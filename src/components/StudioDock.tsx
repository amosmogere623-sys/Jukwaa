import React, { useState } from "react";
import {
  BookOpen,
  Camera,
  Disc,
  Download,
  Film,
  HardDrive,
  ImageIcon,
  Layers,
  Mic,
  MicOff,
  Monitor,
  Palette,
  Play,
  Radio,
  RefreshCw,
  Sliders,
  Square,
  Trash2,
  Usb,
  Video,
  VideoOff,
  Volume2,
  VolumeX,
  Wifi,
} from "lucide-react";
import {
  AudioDevice,
  BibleSlide,
  CameraDevice,
  CameraMode,
  LayoutTheme,
  OutputConfig,
  OutputLayout,
  RecordedClip,
  SourceType,
} from "../types/broadcast";
import { VideoFeed } from "./VideoFeed";

type DockTab = "sources" | "bible" | "audio" | "layouts" | "recordings";

const QUICK_VERSES: Array<{ ref: string; version: string; text: string }> = [
  {
    ref: "John 3:16",
    version: "NIV",
    text: "For God so loved the world that he gave his one and only Son, that whoever believes in him shall not perish but have eternal life.",
  },
  {
    ref: "Psalm 23:1",
    version: "KJV",
    text: "The LORD is my shepherd; I shall not want.",
  },
  {
    ref: "Romans 8:28",
    version: "NIV",
    text: "And we know that in all things God works for the good of those who love him, who have been called according to his purpose.",
  },
  {
    ref: "Isaiah 41:10",
    version: "NIV",
    text: "So do not fear, for I am with you; do not be dismayed, for I am your God.",
  },
];

interface StudioDockProps {
  webcamStream: MediaStream | null;
  screenStream: MediaStream | null;
  cameras: CameraDevice[];
  selectedCameraId: string;
  onSelectCamera: (id: string) => void;
  onRefreshDevices: () => void;
  onStartWebcam: () => void;
  onStopWebcam: () => void;
  onStartScreenShare: () => void;
  onStopScreenShare: () => void;
  cameraMode: CameraMode;
  onCameraModeChange: (mode: CameraMode) => void;
  wirelessUrl: string;
  onWirelessUrlChange: (url: string) => void;
  ndiUrl: string;
  onNdiUrlChange: (url: string) => void;
  videoFileUrl: string;
  videoFileName: string;
  onVideoFileSelect: (file: File) => void;
  imageFileUrl: string;
  imageFileName: string;
  onImageFileSelect: (file: File) => void;
  audioInputs: AudioDevice[];
  selectedAudioId: string;
  onSelectAudio: (id: string) => void;
  micMuted: boolean;
  onToggleMicMute: () => void;
  internalAudioEnabled: boolean;
  onToggleInternalAudio: () => void;
  audioLevel: number;
  isRecording: boolean;
  recordingSeconds: number;
  recordings: RecordedClip[];
  onStartRecording: () => void;
  onStopRecording: () => void;
  onDeleteRecording: (id: string) => void;
  onLoadRecordingToVideo: (clip: RecordedClip) => void;
  previewConfig: OutputConfig;
  streamConfig: OutputConfig;
  projectorConfig: OutputConfig;
  onChangePreview: (next: OutputConfig) => void;
  onChangeStream: (next: OutputConfig) => void;
  onChangeProjector: (next: OutputConfig) => void;
  onSendInputToPrepare: (source: SourceType) => void;
  onApplyBible: (target: "stream" | "projector" | "both" | "clear", slide: BibleSlide) => void;
}

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60)
    .toString()
    .padStart(2, "0");
  const s = (sec % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

export const StudioDock: React.FC<StudioDockProps> = ({
  webcamStream,
  screenStream,
  cameras,
  selectedCameraId,
  onSelectCamera,
  onRefreshDevices,
  onStartWebcam,
  onStopWebcam,
  onStartScreenShare,
  onStopScreenShare,
  cameraMode,
  onCameraModeChange,
  wirelessUrl,
  onWirelessUrlChange,
  ndiUrl,
  onNdiUrlChange,
  videoFileUrl,
  videoFileName,
  onVideoFileSelect,
  imageFileUrl,
  imageFileName,
  onImageFileSelect,
  audioInputs,
  selectedAudioId,
  onSelectAudio,
  micMuted,
  onToggleMicMute,
  internalAudioEnabled,
  onToggleInternalAudio,
  audioLevel,
  isRecording,
  recordingSeconds,
  recordings,
  onStartRecording,
  onStopRecording,
  onDeleteRecording,
  onLoadRecordingToVideo,
  previewConfig,
  streamConfig,
  projectorConfig,
  onChangePreview,
  onChangeStream,
  onChangeProjector,
  onSendInputToPrepare,
  onApplyBible,
}) => {
  const [activeTab, setActiveTab] = useState<DockTab>("sources");
  const [bibleRef, setBibleRef] = useState("John 3:16");
  const [bibleVersion, setBibleVersion] = useState("NIV");
  const [bibleText, setBibleText] = useState(QUICK_VERSES[0].text);

  const isInPrepare = (src: SourceType) => previewConfig.primarySource === src;
  const isInStream = (src: SourceType) => streamConfig.primarySource === src;
  const isInProjector = (src: SourceType) => projectorConfig.primarySource === src;

  const tallyBadges = (src: SourceType) => (
    <div className="flex items-center gap-1">
      {isInPrepare(src) && (
        <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[9px] font-black text-emerald-300">
          PREP
        </span>
      )}
      {isInStream(src) && (
        <span className="rounded bg-red-500/20 px-1.5 py-0.5 text-[9px] font-black text-red-300">
          STRM
        </span>
      )}
      {isInProjector(src) && (
        <span className="rounded bg-gold-500/20 px-1.5 py-0.5 text-[9px] font-black text-gold-300">
          PROJ
        </span>
      )}
    </div>
  );

  return (
    <section className="rounded-xl border border-obsidian-700 bg-obsidian-900/95 p-3">
      {/* Organized vMix-Style Category Tabs */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-obsidian-700/80 pb-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: "sources", label: "Sources & NDI", icon: Layers },
            { id: "bible", label: "Bible Show", icon: BookOpen },
            { id: "audio", label: "Audio (Ext / Int)", icon: Sliders },
            { id: "layouts", label: "Layouts & Stuff", icon: Palette },
            { id: "recordings", label: `Recordings (${recordings.length})`, icon: HardDrive },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as DockTab)}
                className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
                  active
                    ? "border-gold-500 bg-gold-500/15 text-gold-300"
                    : "border-obsidian-700 bg-obsidian-800/70 text-zinc-400 hover:text-zinc-200"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Always-visible compact Audio VU + Offline Record indicator */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Mic className={`h-3.5 w-3.5 ${micMuted ? "text-red-400" : "text-gold-400"}`} />
            <div className="h-2 w-24 overflow-hidden rounded-full bg-obsidian-950">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-gold-400 to-red-500 transition-all duration-75"
                style={{ width: `${audioLevel}%` }}
              />
            </div>
            <span className="font-mono text-[10px] text-zinc-400">{audioLevel}%</span>
          </div>

          <button
            type="button"
            onClick={() => (isRecording ? onStopRecording() : onStartRecording())}
            className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ${
              isRecording
                ? "border-red-500 bg-red-600/25 text-red-300 animate-pulse"
                : "border-obsidian-700 bg-obsidian-800 text-zinc-300 hover:border-red-500/50 hover:text-red-300"
            }`}
            title="Record locally to internal storage when internet is down"
          >
            {isRecording ? <Square className="h-3 w-3 fill-current" /> : <Disc className="h-3 w-3 text-red-400" />}
            {isRecording ? `REC ${formatDuration(recordingSeconds)}` : "Record Offline"}
          </button>
        </div>
      </div>

      {/* TAB 1: SOURCES (CAMERA, SCREEN, VIDEO/IMAGE, NDI/STANDBY) */}
      {activeTab === "sources" && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
          {/* IN 1: CAMERA (WIRED / WIRELESS / NDI) */}
          <div className="flex flex-col justify-between rounded-xl border border-obsidian-700 bg-obsidian-950/70 p-2.5">
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-bold text-zinc-100">
                  <Video className="h-3.5 w-3.5 text-gold-400" />
                  1. Camera
                </span>
                {tallyBadges("webcam")}
              </div>

              <button
                type="button"
                onClick={() => onSendInputToPrepare("webcam")}
                className="group relative aspect-video w-full overflow-hidden rounded-lg border border-obsidian-700 bg-black"
              >
                <VideoFeed
                  stream={webcamStream}
                  sourceType="webcam"
                  mirror={cameraMode === "wired"}
                  cameraMode={cameraMode}
                  wirelessUrl={wirelessUrl}
                  ndiUrl={ndiUrl}
                />
                <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/70 via-transparent to-transparent p-2 opacity-0 transition group-hover:opacity-100">
                  <span className="text-[10px] font-bold uppercase text-emerald-300">
                    Click to Prepare
                  </span>
                </div>
              </button>
            </div>

            <div className="mt-2 space-y-1.5">
              <div className="grid grid-cols-3 gap-1 rounded-md border border-obsidian-700 bg-obsidian-900 p-0.5">
                <button
                  type="button"
                  onClick={() => onCameraModeChange("wired")}
                  className={`flex items-center justify-center gap-1 rounded py-1 text-[10px] font-bold ${
                    cameraMode === "wired" ? "bg-gold-500 text-obsidian-950" : "text-zinc-400"
                  }`}
                >
                  <Usb className="h-3 w-3" />
                  Wired
                </button>
                <button
                  type="button"
                  onClick={() => onCameraModeChange("wireless")}
                  className={`flex items-center justify-center gap-1 rounded py-1 text-[10px] font-bold ${
                    cameraMode === "wireless" ? "bg-gold-500 text-obsidian-950" : "text-zinc-400"
                  }`}
                >
                  <Wifi className="h-3 w-3" />
                  Wi-Fi
                </button>
                <button
                  type="button"
                  onClick={() => onCameraModeChange("ndi")}
                  className={`flex items-center justify-center gap-1 rounded py-1 text-[10px] font-bold ${
                    cameraMode === "ndi" ? "bg-blue-500 text-white" : "text-zinc-400"
                  }`}
                >
                  <Radio className="h-3 w-3" />
                  NDI
                </button>
              </div>

              {cameraMode === "wired" && (
                <>
                  <div className="flex gap-1">
                    <select
                      value={selectedCameraId}
                      onChange={(e) => onSelectCamera(e.target.value)}
                      className="w-full rounded border border-obsidian-700 bg-obsidian-800 px-2 py-1 text-[11px] text-zinc-200 outline-none"
                    >
                      {cameras.length === 0 ? (
                        <option value="">Default / USB Camera</option>
                      ) : (
                        cameras.map((cam) => (
                          <option key={cam.deviceId} value={cam.deviceId}>
                            {cam.label}
                          </option>
                        ))
                      )}
                    </select>
                    <button
                      type="button"
                      onClick={onRefreshDevices}
                      className="rounded border border-obsidian-700 bg-obsidian-800 px-2 text-zinc-400 hover:text-gold-300"
                      title="Refresh cameras"
                    >
                      <RefreshCw className="h-3 w-3" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => (webcamStream ? onStopWebcam() : onStartWebcam())}
                    className={`flex w-full items-center justify-center gap-1 rounded py-1.5 text-[11px] font-bold ${
                      webcamStream
                        ? "bg-red-600/20 text-red-300"
                        : "bg-gold-500 text-obsidian-950 hover:bg-gold-400"
                    }`}
                  >
                    {webcamStream ? <VideoOff className="h-3 w-3" /> : <Camera className="h-3 w-3" />}
                    {webcamStream ? "Stop Camera" : "Start Camera"}
                  </button>
                </>
              )}

              {cameraMode === "wireless" && (
                <input
                  type="text"
                  value={wirelessUrl}
                  onChange={(e) => onWirelessUrlChange(e.target.value)}
                  placeholder="http://192.168.1.50:8080/video"
                  className="w-full rounded border border-obsidian-700 bg-obsidian-900 px-2 py-1.5 font-mono text-[11px] text-zinc-200 outline-none focus:border-gold-500"
                />
              )}

              {cameraMode === "ndi" && (
                <input
                  type="text"
                  value={ndiUrl}
                  onChange={(e) => onNdiUrlChange(e.target.value)}
                  placeholder="ndi://STUDIO-PC/Cam1 or http://..."
                  className="w-full rounded border border-obsidian-700 bg-obsidian-900 px-2 py-1.5 font-mono text-[11px] text-zinc-200 outline-none focus:border-blue-500"
                />
              )}
            </div>
          </div>

          {/* IN 2: SCREEN / EXTERNAL APP (BIBLE SHOW / POWERPOINT) */}
          <div className="flex flex-col justify-between rounded-xl border border-obsidian-700 bg-obsidian-950/70 p-2.5">
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-bold text-zinc-100">
                  <Monitor className="h-3.5 w-3.5 text-gold-400" />
                  2. Screen / External App
                </span>
                {tallyBadges("screen")}
              </div>

              <button
                type="button"
                onClick={() => onSendInputToPrepare("screen")}
                className="group relative aspect-video w-full overflow-hidden rounded-lg border border-obsidian-700 bg-black"
              >
                <VideoFeed stream={screenStream} sourceType="screen" />
                <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/70 via-transparent to-transparent p-2 opacity-0 transition group-hover:opacity-100">
                  <span className="text-[10px] font-bold uppercase text-emerald-300">
                    Click to Prepare
                  </span>
                </div>
              </button>
            </div>

            <div className="mt-2 space-y-1.5">
              <p className="text-[10px] text-zinc-500">
                Capture PowerPoint, Bible Show, EasyWorship, or browser window.
              </p>
              <button
                type="button"
                onClick={() => (screenStream ? onStopScreenShare() : onStartScreenShare())}
                className={`flex w-full items-center justify-center gap-1 rounded py-1.5 text-[11px] font-bold ${
                  screenStream
                    ? "bg-red-600/20 text-red-300"
                    : "border border-gold-500/50 bg-gold-500/15 text-gold-300 hover:bg-gold-500/25"
                }`}
              >
                <Monitor className="h-3 w-3" />
                {screenStream ? "Stop Screen Share" : "Share Screen / App"}
              </button>
            </div>
          </div>

          {/* IN 3: LOCAL VIDEO & IMAGE FILES */}
          <div className="flex flex-col justify-between rounded-xl border border-obsidian-700 bg-obsidian-950/70 p-2.5">
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-bold text-zinc-100">
                  <Film className="h-3.5 w-3.5 text-gold-400" />
                  3. Video & Image
                </span>
                {tallyBadges(isInPrepare("image") ? "image" : "video")}
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => onSendInputToPrepare("video")}
                  className="group relative aspect-video overflow-hidden rounded-lg border border-obsidian-700 bg-black"
                  title="Load Video to Prepare"
                >
                  <VideoFeed
                    stream={null}
                    sourceType="video"
                    videoFileUrl={videoFileUrl}
                    internalAudioEnabled={false}
                  />
                </button>
                <button
                  type="button"
                  onClick={() => onSendInputToPrepare("image")}
                  className="group relative aspect-video overflow-hidden rounded-lg border border-obsidian-700 bg-black"
                  title="Load Image to Prepare"
                >
                  <VideoFeed stream={null} sourceType="image" imageFileUrl={imageFileUrl} />
                </button>
              </div>
            </div>

            <div className="mt-2 grid grid-cols-2 gap-1.5">
              <label className="flex cursor-pointer items-center justify-center gap-1 rounded border border-obsidian-700 bg-obsidian-800 px-2 py-1.5 text-[10px] font-bold text-zinc-200 hover:border-gold-500/50">
                <Film className="h-3 w-3 text-gold-400" />
                <span className="truncate">{videoFileName || "Load Video"}</span>
                <input
                  type="file"
                  accept="video/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) onVideoFileSelect(f);
                  }}
                />
              </label>

              <label className="flex cursor-pointer items-center justify-center gap-1 rounded border border-obsidian-700 bg-obsidian-800 px-2 py-1.5 text-[10px] font-bold text-zinc-200 hover:border-gold-500/50">
                <ImageIcon className="h-3 w-3 text-gold-400" />
                <span className="truncate">{imageFileName || "Load Image"}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) onImageFileSelect(f);
                  }}
                />
              </label>
            </div>
          </div>

          {/* IN 4: NDI NETWORK & STANDBY */}
          <div className="flex flex-col justify-between rounded-xl border border-obsidian-700 bg-obsidian-950/70 p-2.5">
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-bold text-zinc-100">
                  <Radio className="h-3.5 w-3.5 text-blue-400" />
                  4. NDI / Standby
                </span>
                {tallyBadges(isInPrepare("ndi") ? "ndi" : "none")}
              </div>

              <button
                type="button"
                onClick={() => onSendInputToPrepare("ndi")}
                className="flex aspect-video w-full flex-col items-center justify-center rounded-lg border border-obsidian-700 bg-black text-zinc-400 hover:border-blue-500/60"
              >
                <VideoFeed stream={null} sourceType="ndi" ndiUrl={ndiUrl} />
              </button>
            </div>

            <div className="mt-2 space-y-1.5">
              <input
                type="text"
                value={ndiUrl}
                onChange={(e) => onNdiUrlChange(e.target.value)}
                placeholder="ndi://STUDIO-PC/Main"
                className="w-full rounded border border-obsidian-700 bg-obsidian-900 px-2 py-1 font-mono text-[11px] text-zinc-200 outline-none focus:border-blue-500"
              />
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => onSendInputToPrepare("ndi")}
                  className="rounded border border-blue-500/40 bg-blue-600/20 py-1 text-[10px] font-bold text-blue-300 hover:bg-blue-600/30"
                >
                  Cue NDI
                </button>
                <button
                  type="button"
                  onClick={() => onSendInputToPrepare("none")}
                  className="rounded border border-obsidian-700 bg-obsidian-800 py-1 text-[10px] font-bold text-zinc-300 hover:text-white"
                >
                  Cue Black
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: BIBLE SHOW (BUILT-IN + EXTERNAL APP CAPTURE) */}
      {activeTab === "bible" && (
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
          <div className="space-y-2 lg:col-span-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-gold-400">
              Quick Verses
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              {QUICK_VERSES.map((v) => (
                <button
                  key={v.ref}
                  type="button"
                  onClick={() => {
                    setBibleRef(v.ref);
                    setBibleVersion(v.version);
                    setBibleText(v.text);
                  }}
                  className="rounded-lg border border-obsidian-700 bg-obsidian-950 px-2.5 py-2 text-left text-xs font-semibold text-zinc-200 hover:border-gold-500/60"
                >
                  {v.ref} <span className="text-[10px] text-zinc-500">({v.version})</span>
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={onStartScreenShare}
              className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-gold-500/40 bg-gold-500/10 py-2 text-xs font-bold text-gold-300 hover:bg-gold-500/20"
            >
              <Monitor className="h-3.5 w-3.5" />
              Capture External Bible Show Window
            </button>
          </div>

          <div className="space-y-2 lg:col-span-8">
            <div className="grid grid-cols-3 gap-2">
              <input
                type="text"
                value={bibleRef}
                onChange={(e) => setBibleRef(e.target.value)}
                placeholder="Book Chapter:Verse (e.g. John 3:16)"
                className="col-span-2 rounded-lg border border-obsidian-700 bg-obsidian-950 px-3 py-1.5 text-xs text-zinc-100 outline-none focus:border-gold-500"
              />
              <input
                type="text"
                value={bibleVersion}
                onChange={(e) => setBibleVersion(e.target.value)}
                placeholder="Version (NIV / KJV)"
                className="col-span-1 rounded-lg border border-obsidian-700 bg-obsidian-950 px-3 py-1.5 text-xs text-zinc-100 outline-none focus:border-gold-500"
              />
            </div>

            <textarea
              rows={2}
              value={bibleText}
              onChange={(e) => setBibleText(e.target.value)}
              placeholder="Type or paste scripture verse or song lyrics..."
              className="w-full rounded-lg border border-obsidian-700 bg-obsidian-950 px-3 py-2 text-xs text-zinc-100 outline-none focus:border-gold-500"
            />

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  onApplyBible("projector", {
                    visible: true,
                    reference: bibleRef,
                    version: bibleVersion,
                    text: bibleText,
                  })
                }
                className="rounded-lg bg-gold-500 px-3 py-1.5 text-xs font-black text-obsidian-950 hover:bg-gold-400"
              >
                Project Verse
              </button>
              <button
                type="button"
                onClick={() =>
                  onApplyBible("stream", {
                    visible: true,
                    reference: bibleRef,
                    version: bibleVersion,
                    text: bibleText,
                  })
                }
                className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-black text-white hover:bg-red-500"
              >
                Stream Verse
              </button>
              <button
                type="button"
                onClick={() =>
                  onApplyBible("both", {
                    visible: true,
                    reference: bibleRef,
                    version: bibleVersion,
                    text: bibleText,
                  })
                }
                className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-black text-white hover:bg-emerald-500"
              >
                Show on Both
              </button>
              <button
                type="button"
                onClick={() =>
                  onApplyBible("clear", {
                    visible: false,
                    reference: bibleRef,
                    version: bibleVersion,
                    text: bibleText,
                  })
                }
                className="rounded-lg border border-obsidian-700 bg-obsidian-800 px-3 py-1.5 text-xs font-bold text-zinc-300 hover:text-white"
              >
                Clear Verse
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: AUDIO MIXER (EXTERNAL MIC/MIXER + INTERNAL SYSTEM/MEDIA) */}
      {activeTab === "audio" && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <div className="rounded-xl border border-obsidian-700 bg-obsidian-950/70 p-3">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-bold text-zinc-100">
                External Audio (Mic / Audio Mixer)
              </span>
              <button
                type="button"
                onClick={onToggleMicMute}
                className={`flex items-center gap-1 rounded px-2.5 py-1 text-[11px] font-bold ${
                  micMuted ? "bg-red-600 text-white" : "bg-emerald-600/20 text-emerald-300"
                }`}
              >
                {micMuted ? <MicOff className="h-3 w-3" /> : <Mic className="h-3 w-3" />}
                {micMuted ? "Muted" : "Live"}
              </button>
            </div>
            <select
              value={selectedAudioId}
              onChange={(e) => onSelectAudio(e.target.value)}
              className="w-full rounded-lg border border-obsidian-700 bg-obsidian-800 px-2.5 py-2 text-xs text-zinc-200 outline-none"
            >
              {audioInputs.length === 0 ? (
                <option value="">Default Microphone / Mixer</option>
              ) : (
                audioInputs.map((mic) => (
                  <option key={mic.deviceId} value={mic.deviceId}>
                    {mic.label}
                  </option>
                ))
              )}
            </select>
          </div>

          <div className="rounded-xl border border-obsidian-700 bg-obsidian-950/70 p-3">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-bold text-zinc-100">
                Internal Audio (Screen Share & Video Files)
              </span>
              <button
                type="button"
                onClick={onToggleInternalAudio}
                className={`flex items-center gap-1 rounded px-2.5 py-1 text-[11px] font-bold ${
                  internalAudioEnabled
                    ? "bg-emerald-600/20 text-emerald-300"
                    : "bg-red-600 text-white"
                }`}
              >
                {internalAudioEnabled ? (
                  <Volume2 className="h-3 w-3" />
                ) : (
                  <VolumeX className="h-3 w-3" />
                )}
                {internalAudioEnabled ? "Enabled" : "Muted"}
              </button>
            </div>
            <p className="text-xs text-zinc-400">
              Controls audio from local video files and system/tab audio when sharing your screen.
            </p>
          </div>
        </div>
      )}

      {/* TAB 4: CUSTOMIZE SCREEN LAYOUTS & STUFF */}
      {activeTab === "layouts" && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {[
            { label: "1. Prepare Layout", cfg: previewConfig, set: onChangePreview },
            { label: "2. Stream Layout", cfg: streamConfig, set: onChangeStream },
            { label: "3. Projector Layout", cfg: projectorConfig, set: onChangeProjector },
          ].map((item) => (
            <div
              key={item.label}
              className="space-y-2 rounded-xl border border-obsidian-700 bg-obsidian-950/70 p-3"
            >
              <p className="text-xs font-bold text-gold-400">{item.label}</p>
              <div className="grid grid-cols-2 gap-1.5">
                <select
                  value={item.cfg.layout}
                  onChange={(e) =>
                    item.set({ ...item.cfg, layout: e.target.value as OutputLayout })
                  }
                  className="rounded border border-obsidian-700 bg-obsidian-800 px-2 py-1.5 text-[11px] text-zinc-200"
                >
                  <option value="fullscreen">Full Screen</option>
                  <option value="side-by-side">Side-by-Side (2-Up)</option>
                </select>

                <select
                  value={item.cfg.theme || "gold"}
                  onChange={(e) =>
                    item.set({ ...item.cfg, theme: e.target.value as LayoutTheme })
                  }
                  className="rounded border border-obsidian-700 bg-obsidian-800 px-2 py-1.5 text-[11px] text-zinc-200"
                >
                  <option value="gold">Gold Theme</option>
                  <option value="blue">Broadcast Blue</option>
                  <option value="clean">Clean Minimal</option>
                </select>
              </div>
              <input
                type="text"
                value={item.cfg.watermark || ""}
                onChange={(e) => item.set({ ...item.cfg, watermark: e.target.value })}
                placeholder="Station Watermark / Bug (optional)"
                className="w-full rounded border border-obsidian-700 bg-obsidian-900 px-2.5 py-1.5 text-[11px] text-zinc-200 outline-none focus:border-gold-500"
              />
            </div>
          ))}
        </div>
      )}

      {/* TAB 5: RECORD TO INTERNAL STORAGE (OFFLINE BACKUP & STREAM LATER) */}
      {activeTab === "recordings" && (
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-obsidian-700 bg-obsidian-950/70 p-3">
            <div>
              <p className="text-xs font-bold text-zinc-100">
                Offline Backup Recorder (Internal Storage)
              </p>
              <p className="text-[11px] text-zinc-400">
                If your internet goes down, record locally and download or cue the recording to stream later.
              </p>
            </div>
            <button
              type="button"
              onClick={() => (isRecording ? onStopRecording() : onStartRecording())}
              className={`flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-black uppercase ${
                isRecording
                  ? "bg-red-600 text-white"
                  : "bg-gold-500 text-obsidian-950 hover:bg-gold-400"
              }`}
            >
              {isRecording ? <Square className="h-3.5 w-3.5 fill-current" /> : <Disc className="h-3.5 w-3.5" />}
              {isRecording ? `Stop (${formatDuration(recordingSeconds)})` : "Start Recording"}
            </button>
          </div>

          {recordings.length === 0 ? (
            <p className="py-3 text-center text-xs text-zinc-500">
              No recordings yet in this session.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
              {recordings.map((clip) => (
                <div
                  key={clip.id}
                  className="flex items-center justify-between rounded-lg border border-obsidian-700 bg-obsidian-950 px-3 py-2"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-zinc-200">{clip.name}</p>
                    <p className="text-[10px] text-zinc-500">
                      {formatDuration(clip.durationSeconds)} •{" "}
                      {(clip.sizeBytes / (1024 * 1024)).toFixed(1)} MB • {clip.createdAt}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onLoadRecordingToVideo(clip)}
                      className="flex items-center gap-1 rounded bg-emerald-600/20 px-2 py-1 text-[10px] font-bold text-emerald-300 hover:bg-emerald-600/30"
                      title="Load into Prepare to stream later"
                    >
                      <Play className="h-3 w-3" />
                      Stream Later
                    </button>
                    <a
                      href={clip.url}
                      download={clip.name}
                      className="rounded bg-gold-500/20 p-1.5 text-gold-300 hover:bg-gold-500/30"
                      title="Save to internal storage"
                    >
                      <Download className="h-3.5 w-3.5" />
                    </a>
                    <button
                      type="button"
                      onClick={() => onDeleteRecording(clip.id)}
                      className="rounded bg-red-600/15 p-1.5 text-red-300 hover:bg-red-600/30"
                      title="Delete clip"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
};
