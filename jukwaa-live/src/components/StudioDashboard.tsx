import React, { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Disc,
  ExternalLink,
  Monitor,
  PhoneCall,
  Play,
  Radio,
  Square,
  Tv,
  X,
} from "lucide-react";
import { useMediaCapture } from "../hooks/useMediaCapture";
import {
  AddedInput,
  BibleDisplayMode,
  BroadcastState,
  CameraConfig,
  GuestCallInfo,
  LowerThirdItem,
  OutputConfig,
  SocialDestination,
  StreamEncoderConfig,
} from "../types/broadcast";
import {
  createStreamSender,
  listenForStateRequests,
  publishBroadcastState,
} from "../utils/projectorBridge";
import { loadSettings } from "../stores/appSettings";
import { streamService, StreamStats } from "../streaming/streamManager";
import { ndiManager } from "../ndi/ndiManager";

import { AddInputModal } from "./AddInputModal";
import { DisplaySelectorModal, DetectedMonitor } from "./DisplaySelectorModal";
import { GuestCallManagerModal } from "./GuestCallManagerModal";
import { InputStrip } from "./InputStrip";
import { SidebarTabs, SidebarTabId } from "./SidebarTabs";
import { StageCanvas } from "./StageCanvas";
import { DEFAULT_CAMERA_CONFIG } from "./CameraConfigPanel";

interface StudioDashboardProps {
  onExitStudio?: () => void;
}

function formatTime(s: number) {
  const h = Math.floor(s / 3600).toString().padStart(2, "0");
  const m = Math.floor((s % 3600) / 60).toString().padStart(2, "0");
  const ss = (s % 60).toString().padStart(2, "0");
  return `${h}:${m}:${ss}`;
}

const BLANK: OutputConfig = {
  layout: "fullscreen",
  primarySource: "webcam",
  secondarySource: "none",
  showCaptions: false,
  captionTitle: "JUKWAA LIVE",
  captionText: "vMix Live Production",
  theme: "gold",
};

export const StudioDashboard: React.FC<StudioDashboardProps> = ({ onExitStudio: _onExitStudio }) => {
  const settings = loadSettings();

  const {
    webcamStream, screenStream, bibleAppStream, cameras,
    selectedCameraId, setSelectedCameraId,
    audioLevel, micMuted, setMicMuted,
    startWebcam,
    startScreenShare,
    startBibleAppCapture,
    refreshDevices,
    isRecording, recordingSeconds,
    startRecording, stopRecording,
  } = useMediaCapture();

  // Dialogs
  const [addOpen, setAddOpen]                   = useState(false);
  const [displayModalOpen, setDisplayModalOpen] = useState(false);
  const [callManagerOpen, setCallManagerOpen]   = useState(false);

  // Active Sidebar Tab
  const [activeSidebarTab, setActiveSidebarTab] = useState<SidebarTabId | null>("stream");

  // Streaming & System Stats
  const [streamStats, setStreamStats]           = useState<StreamStats>(() => streamService.getCurrentStats());
  const [destinations, setDestinations]         = useState<SocialDestination[]>(() => streamService.getDestinations());
  const [encoder, setEncoder]                   = useState<StreamEncoderConfig>(() => streamService.getEncoder());

  // Call-in Guest state
  const [activeCalls, setActiveCalls]           = useState<GuestCallInfo[]>([]);
  const [callNotice, setCallNotice]             = useState<string | null>(null);

  // NDI state
  const [activeNdiUrl, setActiveNdiUrl]         = useState<string>(settings.ndi.bibleShow.defaultNdiUrl);

  // Camera config
  const [cameraConfig]                          = useState<CameraConfig>(DEFAULT_CAMERA_CONFIG);

  // Projector & Overlays
  const [lowerThirds, setLowerThirds]           = useState<LowerThirdItem[]>([
    {
      id: "lt-1",
      style: "bar-left",
      theme: "gold",
      primaryText: "Pastor David Mwangi",
      secondaryText: "Senior Pastor &bull; Sunday Worship",
      visible: false,
    },
    {
      id: "lt-2",
      style: "church-name",
      theme: "gold",
      primaryText: "JUKWAA LIVE SANCTUARY",
      secondaryText: "Every Stage. One App. Live to the World.",
      visible: true,
    },
  ]);
  const [frozenProjectorConfig, setFrozenProjectorConfig] = useState<OutputConfig | null>(null);

  // Default Inputs (vMix horizontal strip seed inputs)
  const [inputs, setInputs] = useState<AddedInput[]>([
    {
      id: "input-cam-1",
      kind: "camera",
      label: "Camera 1 (Main Stage)",
      sourceType: "webcam",
      cameraMode: "wired",
      cameraConfig: DEFAULT_CAMERA_CONFIG,
    },
    {
      id: "input-screen-1",
      kind: "screen",
      label: "Screen Share (Display)",
      sourceType: "screen",
    },
    {
      id: "input-ndi-bible",
      kind: "ndi",
      label: "NDI (Bible Show)",
      sourceType: "ndi",
      ndiUrl: settings.ndi.bibleShow.defaultNdiUrl,
    },
    {
      id: "input-standby",
      kind: "standby",
      label: "Black / Standby",
      sourceType: "none",
    },
  ]);

  // Two Main Screens: PREVIEW (Prepare) and PROGRAM (Live)
  const [previewConfig, setPreviewConfig] = useState<OutputConfig>({
    ...BLANK,
    primarySource: "webcam",
    captionTitle: "PREVIEW",
    captionText: "Stage Next Source",
  });

  const [state, setState] = useState<BroadcastState>({
    isLive: false,
    isProjecting: false,
    liveSeconds: 0,
    projector: {
      ...BLANK,
      primarySource: "none", // auto-mirrors program unless dedicated slide is set
      captionTitle: "PROJECTOR",
      captionText: "Clean Hall Output",
      showCaptions: false,
    },
    stream: {
      ...BLANK,
      primarySource: "webcam",
      captionTitle: "PROGRAM",
      captionText: "Live Stream Output",
      showCaptions: true,
    },
    lowerThirds: [],
  });

  const stateRef = useRef(state);
  stateRef.current = state;
  const streamsRef = useRef({ webcam: webcamStream, screen: screenStream, bible: bibleAppStream });
  streamsRef.current = { webcam: webcamStream, screen: screenStream, bible: bibleAppStream };

  const senderRef = useRef<ReturnType<typeof createStreamSender> | null>(null);
  const popupRef  = useRef<Window | null>(null);

  const effectiveProjectorConfig = frozenProjectorConfig ?? (
    state.projector.primarySource !== "none" || Boolean(state.projector.ndiOverlay?.visible) || Boolean(state.projector.blackout)
      ? state.projector
      : state.stream // Auto-mirror Program to Projector
  );

  // Sync state & WebRTC loopback across windows/monitors
  useEffect(() => {
    publishBroadcastState({
      ...state,
      projector: effectiveProjectorConfig,
      lowerThirds,
    });
  }, [state, effectiveProjectorConfig, lowerThirds]);

  useEffect(() => {
    const unsub = listenForStateRequests(() => ({
      ...stateRef.current,
      projector: frozenProjectorConfig ?? stateRef.current.projector,
      lowerThirds,
    }));
    const sender = createStreamSender(() => streamsRef.current);
    senderRef.current = sender;
    return () => { unsub(); sender.destroy(); };
  }, [lowerThirds, frozenProjectorConfig]);

  useEffect(() => {
    senderRef.current?.syncStreams();
  }, [webcamStream, screenStream, bibleAppStream]);

  // Stream stats subscription
  useEffect(() => {
    const unsub = streamService.subscribe(setStreamStats);
    ndiManager.startDiscovery();
    return () => {
      unsub();
      ndiManager.stopDiscovery();
    };
  }, []);

  // Auto-detect incoming guest calls over WebRTC/BroadcastChannel
  useEffect(() => {
    const ch = new BroadcastChannel("jukwaa-live-guest-call");
    ch.onmessage = (e) => {
      if (e.data?.type === "GUEST_JOINED" && e.data.payload) {
        handleIncomingCall(e.data.payload as GuestCallInfo);
      } else if (e.data?.type === "GUEST_AUDIO_TOGGLE") {
        setActiveCalls((prev) =>
          prev.map((c) => ({ ...c, isAudioMuted: e.data.muted }))
        );
      } else if (e.data?.type === "GUEST_VIDEO_TOGGLE") {
        setActiveCalls((prev) =>
          prev.map((c) => ({ ...c, isVideoMuted: e.data.muted }))
        );
      } else if (e.data?.type === "GUEST_LEFT") {
        setActiveCalls([]);
      }
    };
    return () => ch.close();
  }, []);

  const handleIncomingCall = (call: GuestCallInfo) => {
    setActiveCalls((prev) => {
      if (prev.some((c) => c.id === call.id)) return prev;
      return [...prev, call];
    });

    setInputs((prev) => {
      if (prev.some((i) => i.id === call.id || (i.kind === "call" && i.label.includes(call.callerName)))) {
        return prev;
      }
      return [
        ...prev,
        {
          id: call.id,
          kind: "call",
          label: `Guest: ${call.callerName}`,
          sourceType: "call",
          callInfo: call,
        },
      ];
    });

    setCallNotice(`📞 Incoming Guest Call from "${call.callerName}" - Auto-added to INPUTS!`);
  };

  /* ── vMix Transitions: CUT, TAKE (Fade), FTB ── */
  const handleCut = () => {
    // Instant switch between Preview and Program
    const currentPreview = { ...previewConfig };
    const currentProgram = { ...state.stream };

    setPreviewConfig({
      ...currentProgram,
      captionTitle: "PREVIEW",
    });

    setState((p) => ({
      ...p,
      stream: {
        ...currentPreview,
        captionTitle: "PROGRAM",
      },
    }));
  };

  const handleTake = () => {
    // Smooth transition from Preview to Program
    const toTake = { ...previewConfig };
    setState((p) => ({
      ...p,
      stream: {
        ...toTake,
        captionTitle: "PROGRAM",
      },
    }));
  };

  const handleTakeToProjector = () => {
    // Route current Preview directly to Projector (Hall Screen)
    const toProjector = { ...previewConfig };
    setState((p) => ({
      ...p,
      projector: {
        ...toProjector,
        captionTitle: "PROJECTOR STAGE",
        showCaptions: false,
      },
    }));
  };

  const handleFTB = () => {
    // Fade to Black / Emergency Blackout toggle
    setState((p) => ({
      ...p,
      stream: { ...p.stream, blackout: !p.stream.blackout },
      projector: { ...p.projector, blackout: !p.projector.blackout },
    }));
  };

  /* ── Input Selection Handlers ── */
  const handleSelectPreview = (input: AddedInput) => {
    if (input.sourceType === "webcam" && input.cameraMode !== "wireless" && !webcamStream) startWebcam();
    if (input.sourceType === "screen" && !screenStream) startScreenShare();

    setPreviewConfig((p) => ({
      ...p,
      primarySource: input.sourceType,
      cameraConfig: input.cameraConfig || cameraConfig,
      cameraMode: input.cameraMode,
      wirelessUrl: input.wirelessUrl,
      callInfo: input.callInfo,
      captionTitle: input.label,
    }));
  };

  const handleTakeLive = (input: AddedInput) => {
    if (input.sourceType === "webcam" && input.cameraMode !== "wireless" && !webcamStream) startWebcam();
    if (input.sourceType === "screen" && !screenStream) startScreenShare();

    setState((p) => ({
      ...p,
      stream: {
        ...p.stream,
        primarySource: input.sourceType,
        cameraConfig: input.cameraConfig || cameraConfig,
        cameraMode: input.cameraMode,
        wirelessUrl: input.wirelessUrl,
        callInfo: input.callInfo,
        captionTitle: input.label,
        blackout: false,
      },
    }));
  };

  const handleAddInput = (newInput: AddedInput, autoStart?: "webcam" | "screen" | "bible-app") => {
    setInputs((prev) => [...prev, newInput]);
    if (autoStart === "webcam") startWebcam();
    if (autoStart === "screen") startScreenShare();
    if (autoStart === "bible-app") startBibleAppCapture();
  };

  const handleRemoveInput = (id: string) => {
    setInputs((prev) => prev.filter((i) => i.id !== id));
  };

  /* ── Projector Actions ── */
  const openProjectorOutput = async (fullscreen = false, monitor?: DetectedMonitor) => {
    try {
      const { invoke } = await import("@tauri-apps/api/core");
      await invoke("open_projector_window", { fullscreen });
      setState((p) => ({ ...p, isProjecting: true }));
    } catch {
      const url = `${window.location.origin}${window.location.pathname}?view=projector`;
      const left = monitor ? monitor.left : (window.screen.availWidth || 1920);
      const top = monitor ? monitor.top : 0;
      const width = monitor ? monitor.width : 1280;
      const height = monitor ? monitor.height : 720;

      if (popupRef.current && !popupRef.current.closed) {
        popupRef.current.focus();
      } else {
        popupRef.current = window.open(
          url,
          "JukwaaProjectorOutput",
          `left=${left},top=${top},width=${width},height=${height},menubar=no,toolbar=no,location=no,status=no`
        );
      }
      setState((p) => ({ ...p, isProjecting: true }));
    }
  };

  const handleToggleGoLive = () => {
    const nextLive = !state.isLive;
    if (nextLive) {
      streamService.startStreaming();
      setState((p) => ({ ...p, isLive: true, liveSeconds: 0 }));
      openProjectorOutput(false);
    } else {
      streamService.stopStreaming();
      setState((p) => ({ ...p, isLive: false }));
    }
  };

  /* ── NDI Bible Show Routing ── */
  const handleRouteNdiToProjector = (url: string, name: string) => {
    setActiveNdiUrl(url);
    setState((p) => ({
      ...p,
      projector: {
        ...p.projector,
        primarySource: "ndi",
        ndiOverlay: { visible: true, displayMode: "fullscreen", ndiUrl: url, sourceName: name },
        captionTitle: name,
        blackout: false,
      },
    }));
  };

  const handleClearProjectorNdi = () => {
    setState((p) => ({
      ...p,
      projector: { ...p.projector, ndiOverlay: undefined, primarySource: "none" },
    }));
  };

  const handleRouteNdiToStreamOverlay = (url: string, name: string, mode: BibleDisplayMode) => {
    setActiveNdiUrl(url);
    setState((p) => ({
      ...p,
      stream: {
        ...p.stream,
        ndiOverlay: { visible: true, displayMode: mode, ndiUrl: url, sourceName: name },
      },
    }));
  };

  const handleClearStreamOverlay = () => {
    setState((p) => ({
      ...p,
      stream: { ...p.stream, ndiOverlay: undefined },
    }));
  };

  const activeWirelessUrl = inputs.find((i) => i.sourceType === "webcam" && i.cameraMode === "wireless")?.wirelessUrl ?? "";
  const effectiveNdiUrl = inputs.find((i) => i.sourceType === "ndi")?.ndiUrl || activeNdiUrl;

  /* ── Bible Lower Third Quick Toggles ── */
  const handleToggleBiblePreview = (mode: BibleDisplayMode = "lower-third") => {
    const url = effectiveNdiUrl || "ndi://BIBLESHOW-PC/Bible Show Output";
    setPreviewConfig((p) => ({
      ...p,
      ndiOverlay:
        p.ndiOverlay?.visible && p.ndiOverlay.displayMode === mode
          ? undefined
          : { visible: true, displayMode: mode, ndiUrl: url, sourceName: "Bible Show" },
    }));
  };

  const handleToggleBibleProgram = (mode: BibleDisplayMode = "lower-third") => {
    const url = effectiveNdiUrl || "ndi://BIBLESHOW-PC/Bible Show Output";
    setState((p) => ({
      ...p,
      stream: {
        ...p.stream,
        ndiOverlay:
          p.stream.ndiOverlay?.visible && p.stream.ndiOverlay.displayMode === mode
            ? undefined
            : { visible: true, displayMode: mode, ndiUrl: url, sourceName: "Bible Show" },
      },
    }));
  };
  const getFileUrl = (cfg: OutputConfig) => inputs.find((i) => i.sourceType === cfg.primarySource && i.fileUrl)?.fileUrl ?? "";

  return (
    <div className="flex h-screen w-screen flex-col bg-obsidian-950 text-zinc-100 overflow-hidden select-none font-sans">
      {/* ══════════════════════════════════════════════════════════════
          TOP BAR (vMix Style): Logo, Project, CPU, Stream, Rec, Go Live
      ══════════════════════════════════════════════════════════════ */}
      <header className="flex h-12 shrink-0 items-center justify-between border-b border-obsidian-800 bg-obsidian-900/95 px-4 backdrop-blur-md">
        {/* Left: Logo & Project Name */}
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-gold-500/50 bg-gradient-to-br from-gold-500/20 to-obsidian-950 text-gold-400 shadow">
            <Tv className="h-4 w-4" />
          </div>
          <div className="flex items-center gap-2">
            <h1 className="gold-gradient-text text-sm font-black tracking-wider">JUKWAA LIVE</h1>
            <span className="rounded border border-obsidian-700 bg-obsidian-800 px-2 py-0.5 text-[10px] font-bold text-zinc-300">
              {settings.projectName}
            </span>
          </div>
        </div>

        {/* Right: CPU, Stream Status, Record, Go Live */}
        <div className="flex items-center gap-3">
          {/* CPU & Memory Indicator */}
          <div className="hidden sm:flex items-center gap-2 rounded-lg border border-obsidian-800 bg-obsidian-950 px-2.5 py-1 text-[11px] font-mono">
            <span className="text-zinc-500">CPU:</span>
            <span className="font-bold text-emerald-400">{streamStats.cpuPercent}%</span>
            <span className="text-zinc-600">|</span>
            <span className="text-zinc-500">RAM:</span>
            <span className="font-bold text-zinc-300">{(streamStats.memoryMb / 1024).toFixed(1)} GB</span>
          </div>

          {/* Stream Status (OFF AIR / ON AIR) */}
          <div
            className={`flex items-center gap-2 rounded-lg border px-3 py-1 text-xs font-bold font-mono transition ${
              state.isLive
                ? "border-red-500/80 bg-red-950/70 text-red-300 shadow-md shadow-red-500/20"
                : "border-obsidian-800 bg-obsidian-950 text-zinc-400"
            }`}
          >
            <span className={`h-2 w-2 rounded-full ${state.isLive ? "bg-red-500 animate-ping" : "bg-zinc-600"}`} />
            {state.isLive ? `ON AIR ${formatTime(streamStats.liveSeconds)}` : "OFF AIR"}
          </div>

          {/* Record Button (REC) */}
          <button
            type="button"
            onClick={() => (isRecording ? stopRecording() : startRecording())}
            className={`flex items-center gap-1.5 rounded-lg border px-3 py-1 text-xs font-black uppercase tracking-wider transition ${
              isRecording
                ? "border-red-500 bg-red-600 text-white live-pulse shadow-md"
                : "border-obsidian-700 bg-obsidian-800 text-zinc-300 hover:border-red-500/50 hover:text-red-300"
            }`}
          >
            {isRecording ? <Square className="h-3 w-3 fill-current" /> : <Disc className="h-3.5 w-3.5 text-red-400" />}
            {isRecording ? `REC ${formatTime(recordingSeconds)}` : "REC"}
          </button>

          {/* Guest Call-In Quick Link */}
          <button
            type="button"
            onClick={() => setCallManagerOpen(true)}
            className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-bold transition ${
              activeCalls.length > 0
                ? "border-emerald-500 bg-emerald-500/20 text-emerald-300 animate-pulse"
                : "border-obsidian-700 bg-obsidian-800 text-zinc-300 hover:border-emerald-500/50 hover:text-emerald-300"
            }`}
            title="vMix Call-In: Remote Guest & Pastor invite link"
          >
            <PhoneCall className="h-3.5 w-3.5 text-emerald-400" />
            <span className="hidden md:inline">Call Link</span>
            {activeCalls.length > 0 && (
              <span className="rounded-full bg-emerald-500 px-1.5 text-[9px] font-black text-black">
                {activeCalls.length}
              </span>
            )}
          </button>

          {/* Go Live Button */}
          <button
            type="button"
            onClick={handleToggleGoLive}
            className={`flex items-center gap-2 rounded-lg px-4 py-1.5 text-xs font-black uppercase tracking-wider shadow-lg transition active:scale-95 ${
              state.isLive
                ? "bg-red-700 hover:bg-red-600 text-white live-pulse"
                : "bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white"
            }`}
          >
            <Radio className="h-3.5 w-3.5" />
            {state.isLive ? "END LIVE" : "GO LIVE"}
          </button>
        </div>
      </header>

      {/* Incoming Call Notification Toast */}
      {callNotice && (
        <div className="mx-4 mt-2 flex items-center justify-between rounded-xl border border-emerald-500/60 bg-emerald-950/80 px-4 py-1.5 text-xs font-bold text-emerald-200 shadow-xl backdrop-blur-md">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
            <span>{callNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setCallNotice(null)}
            className="rounded p-1 text-emerald-400 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════
          MIDDLE SECTION: 2 BIG SCREENS (PREVIEW & PROGRAM) + SIDEBAR
      ══════════════════════════════════════════════════════════════ */}
      <div className="flex flex-1 gap-3 p-3 min-h-0 overflow-hidden">
        {/* Left Area: 2 Big Screens + Central Transitions */}
        <div className="flex flex-1 flex-col gap-3 min-w-0">
          <div className="grid flex-1 grid-cols-1 lg:grid-cols-12 gap-3 min-h-0 items-center">
            {/* 1. LEFT SCREEN: PREVIEW (Green Tally) */}
            <div className="flex flex-col gap-1.5 lg:col-span-5 h-full justify-center">
              <div className="flex items-center justify-between px-1">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                  <span className="text-xs font-black uppercase tracking-wider text-emerald-400">
                    PREVIEW
                  </span>
                  {previewConfig.ndiOverlay?.visible && (
                    <span className="flex items-center gap-1 rounded-full bg-blue-600/90 px-2 py-0.5 text-[9px] font-black uppercase tracking-wider text-white animate-pulse shadow">
                      <BookOpen className="h-2.5 w-2.5" />
                      BBL {previewConfig.ndiOverlay.displayMode === "lower-third" ? "L3" : previewConfig.ndiOverlay.displayMode === "half-screen" ? "½" : "FULL"}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleToggleBiblePreview("lower-third")}
                    className={`flex items-center gap-1 rounded px-2 py-0.5 text-[9px] font-black uppercase transition ${
                      previewConfig.ndiOverlay?.visible && previewConfig.ndiOverlay.displayMode === "lower-third"
                        ? "bg-blue-600 text-white shadow"
                        : "border border-obsidian-700 bg-obsidian-900 text-zinc-400 hover:border-blue-500 hover:text-blue-300"
                    }`}
                    title="Toggle Bible Lower Third on Preview screen"
                  >
                    <BookOpen className="h-2.5 w-2.5" />
                    BBL
                  </button>
                  <span className="rounded bg-obsidian-800 px-2 py-0.5 text-[9px] font-mono text-zinc-400">
                    {previewConfig.captionTitle}
                  </span>
                </div>
              </div>

              <div className="relative aspect-video w-full overflow-hidden rounded-xl border-2 border-emerald-500/80 bg-black shadow-2xl">
                <StageCanvas
                  config={previewConfig}
                  webcamStream={webcamStream}
                  screenStream={screenStream}
                  bibleAppStream={bibleAppStream}
                  lowerThirds={lowerThirds}
                  cameraMode={previewConfig.cameraMode || (previewConfig.wirelessUrl ? "wireless" : undefined)}
                  wirelessUrl={previewConfig.wirelessUrl || activeWirelessUrl}
                  ndiUrl={effectiveNdiUrl}
                  videoFileUrl={getFileUrl(previewConfig)}
                  imageFileUrl={getFileUrl(previewConfig)}
                />
              </div>
            </div>

            {/* 2. CENTER: TRANSITION CONTROLS (vMix CUT / TAKE / FTB) */}
            <div className="flex flex-col items-center justify-center gap-2 lg:col-span-2 py-2">
              <button
                type="button"
                onClick={handleCut}
                className="w-full max-w-[130px] rounded-xl bg-gold-500 py-3 text-xs font-black uppercase tracking-wider text-obsidian-950 shadow-lg hover:bg-gold-400 active:scale-95 transition"
                title="Instant CUT between Preview and Program"
              >
                CUT
              </button>

              <button
                type="button"
                onClick={handleTake}
                className="w-full max-w-[130px] flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-3 text-xs font-black uppercase tracking-wider text-white shadow-lg hover:bg-emerald-500 active:scale-95 transition"
                title="Fade / TAKE Preview to Program"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                TAKE
              </button>

              <button
                type="button"
                onClick={handleTakeToProjector}
                className="w-full max-w-[130px] flex items-center justify-center gap-1 rounded-lg border border-gold-500/40 bg-gold-500/10 py-1.5 text-[10px] font-bold uppercase text-gold-300 hover:bg-gold-500/20 active:scale-95"
                title="Send current Preview directly to Projector"
              >
                <ArrowRight className="h-3 w-3" /> Projector
              </button>

              <button
                type="button"
                onClick={handleFTB}
                className={`w-full max-w-[130px] rounded-lg py-1.5 text-[10px] font-bold uppercase transition ${
                  state.stream.blackout
                    ? "bg-red-600 text-white animate-pulse"
                    : "border border-obsidian-700 bg-obsidian-900 text-zinc-400 hover:text-white"
                }`}
                title="Fade to Black"
              >
                FTB (Black)
              </button>

              {/* Bible NDI Lower Third quick toggles */}
              <div className="w-full max-w-[130px] border-t border-obsidian-800 pt-2 space-y-1.5">
                <p className="text-center text-[8px] font-black uppercase tracking-widest text-zinc-500">
                  Bible NDI
                </p>
                <button
                  type="button"
                  onClick={() => handleToggleBiblePreview("lower-third")}
                  className={`w-full flex items-center justify-center gap-1 rounded-lg py-1.5 text-[10px] font-black uppercase tracking-wide transition ${
                    previewConfig.ndiOverlay?.visible
                      ? "bg-blue-600 text-white shadow-lg shadow-blue-500/30"
                      : "border border-obsidian-700 bg-obsidian-900 text-blue-400 hover:bg-blue-900/40 hover:border-blue-600"
                  }`}
                  title="Toggle Bible NDI as Lower Third on Preview"
                >
                  <BookOpen className="h-3 w-3" />
                  BBL PREVIEW
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleBibleProgram("lower-third")}
                  className={`w-full flex items-center justify-center gap-1 rounded-lg py-1.5 text-[10px] font-black uppercase tracking-wide transition ${
                    state.stream.ndiOverlay?.visible
                      ? "bg-blue-600 text-white shadow-lg shadow-blue-500/30 live-pulse"
                      : "border border-obsidian-700 bg-obsidian-900 text-blue-400 hover:bg-blue-900/40 hover:border-blue-600"
                  }`}
                  title="Toggle Bible NDI as Lower Third on Program (Live Stream)"
                >
                  <BookOpen className="h-3 w-3" />
                  BBL LIVE
                </button>
              </div>
            </div>

            {/* 3. RIGHT SCREEN: PROGRAM / LIVE (Red Tally) + PROJECTOR BELOW */}
            <div className="flex flex-col gap-2 lg:col-span-5 h-full justify-center">
              {/* Main Program Video Screen */}
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <span className={`h-2.5 w-2.5 rounded-full ${state.isLive ? "bg-red-500 animate-pulse" : "bg-red-500/70"}`} />
                    <span className="text-xs font-black uppercase tracking-wider text-red-400">
                      PROGRAM / LIVE
                    </span>
                    {state.stream.ndiOverlay?.visible && (
                      <span className="flex items-center gap-1 rounded-full bg-blue-600/90 px-2 py-0.5 text-[9px] font-black uppercase tracking-wider text-white animate-pulse shadow">
                        <BookOpen className="h-2.5 w-2.5" />
                        BBL {state.stream.ndiOverlay.displayMode === "lower-third" ? "L3" : state.stream.ndiOverlay.displayMode === "half-screen" ? "½" : "FULL"}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleToggleBibleProgram("lower-third")}
                      className={`flex items-center gap-1 rounded px-2 py-0.5 text-[9px] font-black uppercase transition ${
                        state.stream.ndiOverlay?.visible && state.stream.ndiOverlay.displayMode === "lower-third"
                          ? "bg-blue-600 text-white shadow live-pulse"
                          : "border border-obsidian-700 bg-obsidian-900 text-zinc-400 hover:border-blue-500 hover:text-blue-300"
                      }`}
                      title="Toggle Bible Lower Third on Program (Live Stream)"
                    >
                      <BookOpen className="h-2.5 w-2.5" />
                      BBL
                    </button>
                    <span className="rounded bg-obsidian-800 px-2 py-0.5 text-[9px] font-mono text-zinc-400">
                      {state.stream.captionTitle}
                    </span>
                  </div>
                </div>

                <div className="relative aspect-video w-full overflow-hidden rounded-xl border-2 border-red-500 bg-black shadow-2xl">
                  <StageCanvas
                    config={state.stream}
                    webcamStream={webcamStream}
                    screenStream={screenStream}
                    bibleAppStream={bibleAppStream}
                    lowerThirds={lowerThirds}
                    cameraMode={state.stream.cameraMode || (state.stream.wirelessUrl ? "wireless" : undefined)}
                    wirelessUrl={state.stream.wirelessUrl || activeWirelessUrl}
                    ndiUrl={effectiveNdiUrl}
                    videoFileUrl={getFileUrl(state.stream)}
                    imageFileUrl={getFileUrl(state.stream)}
                  />
                </div>
              </div>

              {/* Below Program: Small PROJECTOR OUTPUT Preview */}
              <div className="flex items-center justify-between gap-3 rounded-xl border border-obsidian-800 bg-obsidian-950 p-2 shadow-inner">
                {/* Mini Projector Preview Screen */}
                <div className="relative aspect-video w-28 shrink-0 overflow-hidden rounded-lg border border-gold-500/50 bg-black">
                  <StageCanvas
                    config={effectiveProjectorConfig}
                    webcamStream={webcamStream}
                    screenStream={screenStream}
                    bibleAppStream={bibleAppStream}
                    lowerThirds={lowerThirds}
                    cameraMode={effectiveProjectorConfig.cameraMode || (effectiveProjectorConfig.wirelessUrl ? "wireless" : undefined)}
                    wirelessUrl={effectiveProjectorConfig.wirelessUrl || activeWirelessUrl}
                    ndiUrl={effectiveProjectorConfig.ndiOverlay?.ndiUrl || effectiveNdiUrl}
                    videoFileUrl={getFileUrl(effectiveProjectorConfig)}
                    imageFileUrl={getFileUrl(effectiveProjectorConfig)}
                    cleanOutput
                  />
                </div>

                {/* Projector Controls */}
                <div className="flex flex-1 flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-wider text-gold-400">
                      Projector Output (Hall)
                    </span>
                    <span className="text-[9px] font-mono text-zinc-500">
                      {frozenProjectorConfig ? "FROZEN" : "MIRRORING PROGRAM"}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={() => setDisplayModalOpen(true)}
                      className="flex items-center gap-1 rounded bg-obsidian-800 px-2 py-1 text-[10px] font-bold text-zinc-300 hover:text-gold-300 hover:bg-obsidian-750"
                    >
                      <Monitor className="h-3 w-3 text-gold-400" />
                      Display
                    </button>

                    <button
                      type="button"
                      onClick={() => openProjectorOutput(false)}
                      className="flex items-center gap-1 rounded bg-obsidian-800 px-2 py-1 text-[10px] font-bold text-zinc-300 hover:text-gold-300 hover:bg-obsidian-750"
                    >
                      <ExternalLink className="h-3 w-3" />
                      Window
                    </button>

                    <button
                      type="button"
                      onClick={() => setFrozenProjectorConfig((p) => (p ? null : state.projector))}
                      className={`rounded px-2 py-1 text-[10px] font-bold transition ${
                        frozenProjectorConfig
                          ? "bg-blue-600 text-white"
                          : "bg-obsidian-800 text-zinc-400 hover:text-white"
                      }`}
                    >
                      {frozenProjectorConfig ? "❄️ Frozen" : "Freeze"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Area: Clean Sidebar Tabs (Stream, Audio, Overlays, Projector, Bible NDI) */}
        <SidebarTabs
          activeTab={activeSidebarTab}
          onSelectTab={setActiveSidebarTab}
          destinations={destinations}
          onUpdateDestinations={(d) => {
            setDestinations(d);
            streamService.updateDestinations(d);
          }}
          encoder={encoder}
          onUpdateEncoder={(e) => {
            setEncoder(e);
            streamService.updateEncoder(e);
          }}
          audioLevel={audioLevel}
          micMuted={micMuted}
          onToggleMicMute={() => setMicMuted((v) => !v)}
          inputs={inputs}
          lowerThirds={lowerThirds}
          onUpdateLowerThirds={setLowerThirds}
          projectorConfig={effectiveProjectorConfig}
          isProjecting={state.isProjecting}
          onOpenProjector={() => openProjectorOutput(false)}
          onToggleFreeze={() => setFrozenProjectorConfig((p) => (p ? null : state.projector))}
          isFrozen={Boolean(frozenProjectorConfig)}
          onToggleBlackout={() =>
            setState((p) => ({
              ...p,
              projector: { ...p.projector, blackout: !p.projector.blackout },
            }))
          }
          isBlackout={Boolean(state.projector.blackout)}
          onOpenDisplaySelector={() => setDisplayModalOpen(true)}
          activeNdiUrl={effectiveNdiUrl}
          onRouteNdiToProjector={handleRouteNdiToProjector}
          onClearProjectorNdi={handleClearProjectorNdi}
          onRouteNdiToStreamOverlay={handleRouteNdiToStreamOverlay}
          onClearStreamOverlay={handleClearStreamOverlay}
          isNdiOnProjector={Boolean(state.projector.ndiOverlay?.visible || state.projector.primarySource === "ndi")}
          isNdiOnStream={Boolean(state.stream.ndiOverlay?.visible)}
          onToggleBiblePreview={handleToggleBiblePreview}
          onToggleBibleProgram={handleToggleBibleProgram}
          biblePreviewActive={Boolean(previewConfig.ndiOverlay?.visible)}
          bibleProgramActive={Boolean(state.stream.ndiOverlay?.visible)}
          biblePreviewMode={previewConfig.ndiOverlay?.displayMode ?? "lower-third"}
          bibleProgramMode={state.stream.ndiOverlay?.displayMode ?? "lower-third"}
        />
      </div>

      {/* ══════════════════════════════════════════════════════════════
          BOTTOM SECTION: vMix HORIZONTAL INPUTS ROW
      ══════════════════════════════════════════════════════════════ */}
      <div className="shrink-0 px-3 pb-3">
        <InputStrip
          inputs={inputs}
          webcamStream={webcamStream}
          screenStream={screenStream}
          previewConfig={previewConfig}
          streamConfig={state.stream}
          projectorConfig={effectiveProjectorConfig}
          onSelectPreview={handleSelectPreview}
          onTakeLive={handleTakeLive}
          onAddClick={() => setAddOpen(true)}
          onRemoveInput={handleRemoveInput}
        />
      </div>

      {/* ══════════════════════════════════════════════════════════════
          MODALS
      ══════════════════════════════════════════════════════════════ */}
      {/* 1. Add Input Modal */}
      <AddInputModal
        isOpen={addOpen}
        onClose={() => setAddOpen(false)}
        cameras={cameras}
        selectedCameraId={selectedCameraId}
        onSelectCamera={setSelectedCameraId}
        onRefreshDevices={refreshDevices}
        onAddInput={handleAddInput}
      />

      {/* 2. Display / Projector Screen Selector Modal */}
      <DisplaySelectorModal
        isOpen={displayModalOpen}
        onClose={() => setDisplayModalOpen(false)}
        isProjecting={state.isProjecting}
        onOpenProjector={(fullscreen, monitor) => {
          openProjectorOutput(fullscreen, monitor);
          setDisplayModalOpen(false);
        }}
        onToggleFreeze={() => setFrozenProjectorConfig((p) => (p ? null : state.projector))}
        isFrozen={Boolean(frozenProjectorConfig)}
        onToggleBlackout={() =>
          setState((p) => ({
            ...p,
            projector: { ...p.projector, blackout: !p.projector.blackout },
          }))
        }
        isBlackout={Boolean(state.projector.blackout)}
      />

      {/* 3. vMix-Style Call-In & Guest Manager Modal */}
      <GuestCallManagerModal
        isOpen={callManagerOpen}
        onClose={() => setCallManagerOpen(false)}
        activeCalls={activeCalls}
        onSimulateCall={(name) =>
          handleIncomingCall({
            id: `call-${Date.now()}`,
            callerName: name || "Pastor David (Guest Speaker)",
            location: "Sanctuary Branch",
            isAudioMuted: false,
            isVideoMuted: false,
            status: "connected",
            connectedAt: new Date().toLocaleTimeString(),
            layoutMode: "side-by-side",
          })
        }
        onToggleMuteAudio={(id) =>
          setActiveCalls((prev) =>
            prev.map((c) => (c.id === id ? { ...c, isAudioMuted: !c.isAudioMuted } : c))
          )
        }
        onToggleMuteVideo={(id) =>
          setActiveCalls((prev) =>
            prev.map((c) => (c.id === id ? { ...c, isVideoMuted: !c.isVideoMuted } : c))
          )
        }
        onDisconnectCall={(id) => {
          setActiveCalls((prev) => prev.filter((c) => c.id !== id));
          setInputs((prev) => prev.filter((i) => i.id !== id));
        }}
        onSendCallToPrepare={(call, layout) => {
          setPreviewConfig((p) => ({
            ...p,
            primarySource: layout === "fullscreen" ? "call" : "webcam",
            secondarySource: layout === "fullscreen" ? "none" : "call",
            layout: layout === "pip" ? "split-pip" : layout,
            callInfo: call,
            captionTitle: call.callerName,
            captionText: "Guest Call",
          }));
          setCallManagerOpen(false);
        }}
      />
    </div>
  );
};
