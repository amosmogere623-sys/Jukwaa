import React, { useState } from "react";
import {
  BookOpen,
  Camera,
  Check,
  Film,
  Headphones,
  ImageIcon,
  Monitor,
  PhoneCall,
  Plus,
  Radio,
  RefreshCw,
  Square,
  Usb,
  Wifi,
  X,
} from "lucide-react";
import { AddedInput, AudioDevice, BibleDisplayMode, CameraDevice, CameraMode } from "../types/broadcast";
import { loadSettings } from "../stores/appSettings";

type AddCategory = "camera" | "screen" | "ndi" | "video" | "image" | "bible" | "audio" | "call" | "standby";

// Quick verse presets are loaded from user-editable app settings
const QUICK_VERSES: Array<{ ref: string; version: string; text: string }> =
  loadSettings().quickVerses ?? [];

interface AddInputModalProps {
  isOpen: boolean;
  onClose: () => void;
  cameras: CameraDevice[];
  audioInputs?: AudioDevice[];
  selectedCameraId: string;
  onSelectCamera: (id: string) => void;
  onRefreshDevices: () => void;
  onAddInput: (input: AddedInput, autoStart?: "webcam" | "screen" | "bible-app") => void;
}

export const AddInputModal: React.FC<AddInputModalProps> = ({
  isOpen,
  onClose,
  cameras,
  audioInputs = [],
  selectedCameraId,
  onSelectCamera,
  onRefreshDevices,
  onAddInput,
}) => {
  const [category, setCategory] = useState<AddCategory>("camera");
  const [cameraMode, setCameraMode] = useState<CameraMode>("wired");
  const [wirelessUrl, setWirelessUrl] = useState("");
  const [ndiUrl, setNdiUrl] = useState("");
  const [fileUrl, setFileUrl] = useState("");
  const [fileName, setFileName] = useState("");
  const [bibleSourceType, setBibleSourceType] = useState<"ndi-network" | "external-window" | "external-url" | "built-in">("ndi-network");
  const [bibleAppUrl, setBibleAppUrl] = useState(() => loadSettings().bibleStageUrl || "");
  const [bibleDisplayMode, setBibleDisplayMode] = useState<BibleDisplayMode>("lower-third");
  const [bibleRef, setBibleRef] = useState(QUICK_VERSES[0]?.ref ?? "John 3:16");
  const [bibleVersion, setBibleVersion] = useState(QUICK_VERSES[0]?.version ?? "NIV");
  const [bibleText, setBibleText] = useState(QUICK_VERSES[0]?.text ?? "");
  // Audio state
  const [selectedAudioDeviceId, setSelectedAudioDeviceId] = useState("");
  const [audioLabel, setAudioLabel] = useState("Microphone Input");
  const [audioGain, setAudioGain] = useState(100);

  if (!isOpen) return null;

  const handleConfirm = () => {
    const id = `${category}-${Date.now()}`;

    if (category === "camera") {
      onAddInput(
        {
          id,
          kind: "camera",
          label:
            cameraMode === "wired"
              ? cameras.find((c) => c.deviceId === selectedCameraId)?.label || "Wired Camera"
              : cameraMode === "wireless"
              ? "Wireless Cam"
              : "NDI Camera",
          sourceType: cameraMode === "ndi" ? "ndi" : "webcam",
          cameraMode,
          wirelessUrl: cameraMode === "wireless" ? wirelessUrl : undefined,
          ndiUrl: cameraMode === "ndi" ? ndiUrl : undefined,
        },
        cameraMode === "wired" ? "webcam" : undefined
      );
      onClose();
      return;
    }

    if (category === "screen") {
      onAddInput(
        {
          id,
          kind: "screen",
          label: "Screen / External App",
          sourceType: "screen",
        },
        "screen"
      );
      onClose();
      return;
    }

    if (category === "ndi") {
      onAddInput({
        id,
        kind: "ndi",
        label: ndiUrl ? ndiUrl.replace("ndi://", "") : "NDI Source",
        sourceType: "ndi",
        ndiUrl,
      });
      onClose();
      return;
    }

    if (category === "video") {
      onAddInput({
        id,
        kind: "video",
        label: fileName || "Video Clip",
        sourceType: "video",
        fileUrl,
      });
      onClose();
      return;
    }

    if (category === "image") {
      onAddInput({
        id,
        kind: "image",
        label: fileName || "Image Slide",
        sourceType: "image",
        fileUrl,
      });
      onClose();
      return;
    }

    if (category === "bible") {
      if (bibleSourceType === "ndi-network") {
        onAddInput({
          id,
          kind: "ndi",
          label: "Bible Show (NDI)",
          sourceType: "ndi",
          ndiUrl: ndiUrl || "ndi://BIBLESHOW-PC/Bible Show Output",
          bibleDisplayMode,
        });
        onClose();
        return;
      }

      if (bibleSourceType === "external-window") {
        onAddInput(
          {
            id,
            kind: "bible",
            label: "BibleShow App",
            sourceType: "bible-app",
            bibleDisplayMode,
          },
          "bible-app"
        );
        onClose();
        return;
      }

      if (bibleSourceType === "external-url") {
        onAddInput({
          id,
          kind: "bible",
          label: "BibleShow Stage URL",
          sourceType: "bible-app",
          bibleAppUrl,
          bibleDisplayMode,
        });
        onClose();
        return;
      }

      onAddInput({
        id,
        kind: "bible",
        label: `Bible: ${bibleRef}`,
        sourceType: "none",
        bibleDisplayMode,
        bible: {
          visible: true,
          reference: bibleRef,
          version: bibleVersion,
          text: bibleText,
          displayMode: bibleDisplayMode,
        },
      });
      onClose();
      return;
    }

    if (category === "standby") {
      onAddInput({
        id,
        kind: "standby",
        label: "Black / Standby",
        sourceType: "none",
      });
      onClose();
      return;
    }

    if (category === "audio") {
      onAddInput({
        id,
        kind: "audio",
        label: audioLabel || "Mic Input",
        sourceType: "audio",
        audioDeviceId: selectedAudioDeviceId || undefined,
        audioGain,
      });
      onClose();
      return;
    }

    if (category === "call") {
      onAddInput({
        id,
        kind: "call",
        label: "Guest Call (vMix Call)",
        sourceType: "call",
        callInfo: {
          id: `call-${Date.now()}`,
          callerName: "Guest Speaker (Pastor David)",
          location: "Remote Sanctuary",
          isAudioMuted: false,
          isVideoMuted: false,
          status: "connected",
          connectedAt: new Date().toLocaleTimeString(),
          layoutMode: "side-by-side",
        },
      });
      onClose();
      return;
    }

    // fallthrough → standby
    onAddInput({
      id,
      kind: "standby",
      label: "Black / Standby",
      sourceType: "none",
    });
    onClose();
  };

  const categories: Array<{ id: AddCategory; label: string; icon: React.ElementType }> = [
    { id: "camera", label: "Camera (Wired / Wi-Fi)", icon: Camera },
    { id: "screen", label: "Screen / Displays", icon: Monitor },
    { id: "ndi", label: "NDI Network", icon: Radio },
    { id: "call", label: "Guest Call-In (vMix Call)", icon: PhoneCall },
    { id: "video", label: "Video File", icon: Film },
    { id: "image", label: "Image / Slide", icon: ImageIcon },
    { id: "bible", label: "Bible Show", icon: BookOpen },
    { id: "audio", label: "Audio Input (Mic / Line)", icon: Headphones },
    { id: "standby", label: "Black / Colour", icon: Square },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="flex w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-obsidian-700 bg-obsidian-900 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-obsidian-700 px-5 py-3">
          <div className="flex items-center gap-2">
            <Plus className="h-4 w-4 text-gold-400" />
            <h2 className="text-sm font-black uppercase tracking-wider text-zinc-100">
              Input Select (Add to Studio)
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-zinc-400 hover:bg-obsidian-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* vMix-style Split Body: Left Categories | Right Config */}
        <div className="grid min-h-[300px] grid-cols-1 sm:grid-cols-12">
          <div className="border-b border-obsidian-700 bg-obsidian-950/60 p-2 sm:col-span-4 sm:border-b-0 sm:border-r">
            <div className="space-y-1">
              {categories.map((cat) => {
                const Icon = cat.icon;
                const active = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-bold transition ${
                      active
                        ? "bg-gold-500 text-obsidian-950"
                        : "text-zinc-300 hover:bg-obsidian-800"
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{cat.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col justify-between p-5 sm:col-span-8">
            <div className="space-y-3">
              {/* Auto-Scan Status Banner */}
              <div className="flex items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-950/20 px-3 py-1.5 text-[11px] text-emerald-300">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="font-bold">Auto-Scan (Every 5s):</span>
                  <span className="font-mono text-zinc-300">
                    {cameras.length} Cams &bull; 2 Displays &bull; 3 NDI
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onRefreshDevices}
                  className="flex items-center gap-1 rounded bg-obsidian-800 px-2 py-0.5 text-[10px] font-bold text-zinc-300 hover:text-white"
                >
                  <RefreshCw className="h-2.5 w-2.5" />
                  Scan Now
                </button>
              </div>

              {category === "camera" && (
                <>
                  <p className="text-xs font-bold text-zinc-200">Select Camera Connection</p>
                  <div className="grid grid-cols-3 gap-1.5 rounded-lg border border-obsidian-700 bg-obsidian-950 p-1">
                    <button
                      type="button"
                      onClick={() => setCameraMode("wired")}
                      className={`flex items-center justify-center gap-1 rounded py-1.5 text-xs font-bold ${
                        cameraMode === "wired"
                          ? "bg-gold-500 text-obsidian-950"
                          : "text-zinc-400"
                      }`}
                    >
                      <Usb className="h-3.5 w-3.5" />
                      Wired / HDMI
                    </button>
                    <button
                      type="button"
                      onClick={() => setCameraMode("wireless")}
                      className={`flex items-center justify-center gap-1 rounded py-1.5 text-xs font-bold ${
                        cameraMode === "wireless"
                          ? "bg-gold-500 text-obsidian-950"
                          : "text-zinc-400"
                      }`}
                    >
                      <Wifi className="h-3.5 w-3.5" />
                      Wireless IP
                    </button>
                    <button
                      type="button"
                      onClick={() => setCameraMode("ndi")}
                      className={`flex items-center justify-center gap-1 rounded py-1.5 text-xs font-bold ${
                        cameraMode === "ndi" ? "bg-blue-600 text-white" : "text-zinc-400"
                      }`}
                    >
                      <Radio className="h-3.5 w-3.5" />
                      NDI Cam
                    </button>
                  </div>

                  {cameraMode === "wired" && (
                    <div className="flex flex-col gap-2">
                      <label className="text-[10px] font-bold uppercase text-zinc-400">
                        Discovered Video Input Devices:
                      </label>
                      <div className="flex flex-col gap-1.5 max-h-44 overflow-y-auto">
                        {cameras.map((c) => {
                          const isSel = c.deviceId === selectedCameraId;
                          return (
                            <button
                              key={c.deviceId}
                              type="button"
                              onClick={() => onSelectCamera(c.deviceId)}
                              className={`flex items-center justify-between rounded-lg border p-2 text-left transition ${
                                isSel
                                  ? "border-emerald-500 bg-emerald-500/15 text-emerald-300"
                                  : "border-obsidian-700 bg-obsidian-950 text-zinc-300 hover:border-obsidian-600"
                              }`}
                            >
                              <div className="flex items-center gap-2">
                                <Camera className="h-3.5 w-3.5 text-gold-400" />
                                <span className="text-xs font-bold">{c.label}</span>
                              </div>
                              {isSel && <Check className="h-3.5 w-3.5 text-emerald-400" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {cameraMode === "wireless" && (
                    <input
                      type="text"
                      value={wirelessUrl}
                      onChange={(e) => setWirelessUrl(e.target.value)}
                      placeholder="http://192.168.1.50:8080/video"
                      className="w-full rounded-lg border border-obsidian-700 bg-obsidian-950 px-3 py-2 font-mono text-xs text-zinc-200 outline-none focus:border-gold-500"
                    />
                  )}

                  {cameraMode === "ndi" && (
                    <input
                      type="text"
                      value={ndiUrl}
                      onChange={(e) => setNdiUrl(e.target.value)}
                      placeholder="ndi://STUDIO-PC/Cam1"
                      className="w-full rounded-lg border border-obsidian-700 bg-obsidian-950 px-3 py-2 font-mono text-xs text-zinc-200 outline-none focus:border-blue-500"
                    />
                  )}
                </>
              )}

              {category === "screen" && (
                <div className="flex flex-col gap-2.5">
                  <p className="text-xs font-bold text-zinc-200">Discovered Screen / Display Sources</p>
                  <div className="grid grid-cols-1 gap-2">
                    <button
                      type="button"
                      onClick={() => handleConfirm()}
                      className="flex items-center justify-between rounded-xl border border-obsidian-700 bg-obsidian-950 p-3 text-left hover:border-gold-500"
                    >
                      <div className="flex items-center gap-2.5">
                        <Monitor className="h-4 w-4 text-gold-400" />
                        <div>
                          <p className="text-xs font-bold text-zinc-200">Display 1 (Primary Desktop & Windows)</p>
                          <p className="text-[10px] text-zinc-500 font-mono">1920x1080 &bull; Studio Control Screen</p>
                        </div>
                      </div>
                      <span className="rounded bg-gold-500/10 px-2 py-0.5 text-[10px] font-bold text-gold-300">
                        Add Screen
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleConfirm()}
                      className="flex items-center justify-between rounded-xl border border-obsidian-700 bg-obsidian-950 p-3 text-left hover:border-gold-500"
                    >
                      <div className="flex items-center gap-2.5">
                        <Monitor className="h-4 w-4 text-emerald-400" />
                        <div>
                          <p className="text-xs font-bold text-zinc-200">Display 2 (HDMI Sanctuary Projector / Hall Screen)</p>
                          <p className="text-[10px] text-zinc-500 font-mono">1920x1080 &bull; Extended Screen</p>
                        </div>
                      </div>
                      <span className="rounded bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                        Add Screen
                      </span>
                    </button>
                  </div>
                </div>
              )}

              {category === "ndi" && (
                <div className="flex flex-col gap-2.5">
                  <label className="text-xs font-bold text-zinc-300">
                    Discovered NDI Network Sources:
                  </label>
                  <div className="flex flex-col gap-1.5">
                    {[
                      { name: "BIBLESHOW-PC (Bible Show Output)", url: "ndi://BIBLESHOW-PC/Bible Show Output" },
                      { name: "CHURCH-PC (NDI Hall Output)", url: "ndi://CHURCH-PC/NDI Hall Output" },
                      { name: "CAM-01-NDI (Sanctuary PTZ Cam)", url: "ndi://CAM-01-NDI/PTZ" },
                    ].map((n) => (
                      <button
                        key={n.url}
                        type="button"
                        onClick={() => setNdiUrl(n.url)}
                        className={`flex items-center justify-between rounded-lg border p-2 text-left transition ${
                          ndiUrl === n.url
                            ? "border-blue-500 bg-blue-500/20 text-blue-300"
                            : "border-obsidian-700 bg-obsidian-950 text-zinc-300 hover:border-blue-500/50"
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <Radio className="h-3.5 w-3.5 text-blue-400" />
                          <span className="text-xs font-bold">{n.name}</span>
                        </div>
                        <span className="font-mono text-[9px] text-zinc-500">{n.url}</span>
                      </button>
                    ))}
                  </div>
                  <input
                    type="text"
                    value={ndiUrl}
                    onChange={(e) => setNdiUrl(e.target.value)}
                    placeholder="Or custom: ndi://DEVICE/StreamName"
                    className="w-full rounded-lg border border-obsidian-700 bg-obsidian-950 px-3 py-2 font-mono text-xs text-zinc-200 outline-none focus:border-blue-500"
                  />
                </div>
              )}

              {category === "call" && (
                <div className="flex flex-col gap-3 rounded-2xl border border-emerald-500/40 bg-emerald-950/20 p-4">
                  <div className="flex items-center gap-2">
                    <PhoneCall className="h-5 w-5 text-emerald-400" />
                    <div>
                      <h3 className="text-xs font-black uppercase text-emerald-300">
                        vMix Guest Call-In
                      </h3>
                      <p className="text-[11px] text-zinc-400">
                        Add a remote caller input for interviews, remote pastors, and testimonies
                      </p>
                    </div>
                  </div>
                  <p className="text-[11px] text-zinc-300">
                    Guests connect directly via browser link. Once added, you can preview the caller in PREPARE and switch between main camera and caller side-by-side!
                  </p>
                </div>
              )}

              {(category === "video" || category === "image") && (
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-zinc-300">
                    Browse {category === "video" ? "Video File (.mp4, .webm)" : "Image (.png, .jpg)"}
                  </label>
                  <input
                    type="file"
                    accept={category === "video" ? "video/*" : "image/*"}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        setFileUrl(URL.createObjectURL(f));
                        setFileName(f.name);
                      }
                    }}
                    className="w-full rounded-lg border border-obsidian-700 bg-obsidian-950 p-2 text-xs text-zinc-300"
                  />
                  {fileName && (
                    <p className="text-[11px] text-emerald-400">Selected: {fileName}</p>
                  )}
                </div>
              )}

              {category === "bible" && (
                <div className="space-y-3">
                  <div className="grid grid-cols-3 gap-1.5 rounded-lg border border-obsidian-700 bg-obsidian-950 p-1">
                    {(
                      [
                        { id: "ndi-network", label: "NDI Network (Bible Show)" },
                        { id: "external-window", label: "Window Capture" },
                        { id: "external-url", label: "Stage Web URL" },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setBibleSourceType(m.id)}
                        className={`rounded py-1.5 text-[11px] font-bold transition ${
                          bibleSourceType === m.id
                            ? "bg-gold-500 text-obsidian-950"
                            : "text-zinc-400 hover:text-zinc-200"
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>

                  {/* Verse / BibleShow Display Layout */}
                  <div>
                    <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                      Verse Display Size
                    </p>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(
                        [
                          { id: "fullscreen", label: "Full Screen" },
                          { id: "half-screen", label: "Half Screen" },
                          { id: "lower-third", label: "Lower Third" },
                        ] as const
                      ).map((dm) => (
                        <button
                          key={dm.id}
                          type="button"
                          onClick={() => setBibleDisplayMode(dm.id)}
                          className={`rounded-lg border py-1.5 text-[11px] font-bold transition ${
                            bibleDisplayMode === dm.id
                              ? "border-gold-500 bg-gold-500/20 text-gold-300"
                              : "border-obsidian-700 bg-obsidian-950 text-zinc-400 hover:text-zinc-200"
                          }`}
                        >
                          {dm.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {bibleSourceType === "ndi-network" && (
                    <div className="rounded-xl border border-blue-500/40 bg-obsidian-950/90 p-3 text-xs text-zinc-300 space-y-2">
                      <div className="flex items-center gap-2 text-blue-300 font-bold">
                        <Radio className="h-4 w-4 animate-pulse text-blue-400" />
                        <span>NDI Bible Show Stream</span>
                      </div>
                      <p className="text-[11px] text-zinc-400">
                        Enter the NDI URL broadcasted by Bible Show on your local network:
                      </p>
                      <input
                        type="text"
                        value={ndiUrl}
                        onChange={(e) => setNdiUrl(e.target.value)}
                        placeholder="ndi://BIBLESHOW-PC/Bible Show Output"
                        className="w-full rounded-lg border border-obsidian-700 bg-obsidian-900 px-3 py-1.5 font-mono text-xs text-zinc-200 outline-none focus:border-blue-500"
                      />
                      <div className="flex flex-wrap gap-1 pt-1">
                        <span className="text-[10px] text-zinc-500 mr-1">Presets:</span>
                        {[
                          "ndi://BIBLESHOW-PC/Bible Show Output",
                          "ndi://BIBLESHOW-PC/Lower Third Key",
                          "ndi://CHURCH-PC/BibleShow",
                        ].map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => setNdiUrl(preset)}
                            className="rounded bg-obsidian-800 px-2 py-0.5 text-[9px] font-mono text-blue-300 hover:bg-obsidian-700"
                          >
                            {preset.replace("ndi://", "")}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {bibleSourceType === "external-window" && (
                    <div className="rounded-xl border border-obsidian-700 bg-obsidian-950/70 p-3 text-xs text-zinc-300">
                      <p className="font-bold text-gold-300">Connect External BibleShow App</p>
                      <p className="mt-1 text-zinc-400">
                        Open <strong>BibleShow</strong> (or EasyWorship / OpenLP) on your PC, then
                        click <strong>Add Input</strong> to pick the BibleShow window directly.
                      </p>
                    </div>
                  )}

                  {bibleSourceType === "external-url" && (
                    <div>
                      <label className="mb-1 block text-xs font-bold text-zinc-300">
                        External Bible Stage Display URL
                      </label>
                      <input
                        type="text"
                        value={bibleAppUrl}
                        onChange={(e) => setBibleAppUrl(e.target.value)}
                        placeholder="e.g. http://192.168.1.100:4316/stage"
                        className="w-full rounded-lg border border-obsidian-700 bg-obsidian-950 px-3 py-2 font-mono text-xs text-zinc-200 outline-none focus:border-gold-500"
                      />
                    </div>
                  )}

                  {bibleSourceType === "built-in" && (
                    <>
                      <div className="flex flex-wrap gap-1.5">
                        {QUICK_VERSES.map((v) => (
                          <button
                            key={v.ref}
                            type="button"
                            onClick={() => {
                              setBibleRef(v.ref);
                              setBibleVersion(v.version);
                              setBibleText(v.text);
                            }}
                            className="rounded border border-obsidian-700 bg-obsidian-800 px-2 py-1 text-[11px] font-semibold text-zinc-200 hover:border-gold-500"
                          >
                            {v.ref}
                          </button>
                        ))}
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        <input
                          type="text"
                          value={bibleRef}
                          onChange={(e) => setBibleRef(e.target.value)}
                          placeholder="Reference"
                          className="col-span-2 rounded border border-obsidian-700 bg-obsidian-950 px-2.5 py-1.5 text-xs text-zinc-100"
                        />
                        <input
                          type="text"
                          value={bibleVersion}
                          onChange={(e) => setBibleVersion(e.target.value)}
                          placeholder="Version"
                          className="rounded border border-obsidian-700 bg-obsidian-950 px-2.5 py-1.5 text-xs text-zinc-100"
                        />
                      </div>
                      <textarea
                        rows={3}
                        value={bibleText}
                        onChange={(e) => setBibleText(e.target.value)}
                        className="w-full rounded border border-obsidian-700 bg-obsidian-950 px-2.5 py-1.5 text-xs text-zinc-100"
                      />
                    </>
                  )}
                </div>
              )}

              {category === "standby" && (
                <p className="text-xs text-zinc-400">
                  Adds a clean Black / Standby input tile to your switcher dock.
                </p>
              )}

              {category === "audio" && (
                <div className="space-y-3">
                  <p className="text-xs font-bold text-zinc-200">Audio Input (Mic / Line-In / Mixer)</p>

                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-zinc-400">Channel Label</label>
                    <input
                      type="text"
                      value={audioLabel}
                      onChange={(e) => setAudioLabel(e.target.value)}
                      placeholder="e.g. Wireless Mic 1 / Line In / Mixer"
                      className="w-full rounded-lg border border-obsidian-700 bg-obsidian-950 px-3 py-2 text-xs text-zinc-200 outline-none focus:border-gold-500"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-zinc-400">Select Device</label>
                    <div className="flex gap-1.5">
                      <select
                        value={selectedAudioDeviceId}
                        onChange={(e) => setSelectedAudioDeviceId(e.target.value)}
                        className="w-full rounded-lg border border-obsidian-700 bg-obsidian-800 px-3 py-2 text-xs text-zinc-200 outline-none"
                      >
                        <option value="">Default / System Mic</option>
                        {audioInputs.map((d) => (
                          <option key={d.deviceId} value={d.deviceId}>
                            {d.label || `Microphone (${d.deviceId.slice(0, 8)})`}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={onRefreshDevices}
                        className="rounded-lg border border-obsidian-700 bg-obsidian-800 px-3 text-zinc-300 hover:text-gold-300"
                        title="Refresh audio devices"
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <div>
                    <div className="mb-1 flex items-center justify-between">
                      <label className="text-[11px] font-bold text-zinc-400">Gain / Level</label>
                      <span className="text-[11px] font-mono text-gold-400">{audioGain}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={200}
                      value={audioGain}
                      onChange={(e) => setAudioGain(Number(e.target.value))}
                      className="w-full accent-gold-500"
                    />
                    <div className="mt-1 flex justify-between text-[10px] text-zinc-500">
                      <span>0% (Mute)</span><span>100% (Unity)</span><span>200% (Boost)</span>
                    </div>
                  </div>

                  <div className="rounded-lg border border-obsidian-700 bg-obsidian-950/70 p-3 text-[11px] text-zinc-400">
                    <p className="font-bold text-gold-300 mb-1">🎙 Supported Inputs</p>
                    <ul className="list-disc list-inside space-y-0.5">
                      <li>USB / XLR Microphone</li>
                      <li>Line-In (Mixer / Audio Interface)</li>
                      <li>Bluetooth Headset / Wireless Receiver</li>
                    </ul>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-5 flex justify-end gap-2 border-t border-obsidian-700 pt-3">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-obsidian-700 bg-obsidian-800 px-4 py-1.5 text-xs font-semibold text-zinc-300"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                className="flex items-center gap-1.5 rounded-lg bg-gold-500 px-4 py-1.5 text-xs font-black uppercase text-obsidian-950 hover:bg-gold-400"
              >
                <Check className="h-3.5 w-3.5" />
                Add Input
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
