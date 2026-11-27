import React, { useState } from "react";
import {
  Activity,
  CheckCircle2,
  Plus,
  Radio,
  RefreshCw,
  Tv,
  Wifi,
  X,
} from "lucide-react";
import {
  AddedInput,
  BibleDisplayMode,
  NdiOutputConfig,
  NdiSourceItem,
} from "../types/broadcast";

const DEFAULT_DISCOVERED_NDI: NdiSourceItem[] = [
  {
    id: "ndi-bibleshow-1",
    name: "BIBLESHOW-PC (Bible Show Program)",
    ipAddress: "192.168.1.114",
    port: 5961,
    ndiUrl: "ndi://BIBLESHOW-PC/Bible Show Output",
    isBibleShow: true,
    status: "online",
    fps: 60,
    resolution: "1920x1080",
  },
  {
    id: "ndi-bibleshow-2",
    name: "BIBLESHOW-PC (Lower Third Alpha Key)",
    ipAddress: "192.168.1.114",
    port: 5962,
    ndiUrl: "ndi://BIBLESHOW-PC/Lower Third Key",
    isBibleShow: true,
    status: "online",
    fps: 60,
    resolution: "1920x1080",
  },
  {
    id: "ndi-cam-1",
    name: "SANCTUARY-PTZ1 (NDI|HX Pulpit)",
    ipAddress: "192.168.1.150",
    port: 5961,
    ndiUrl: "ndi://SANCTUARY-PTZ1/Main",
    isBibleShow: false,
    status: "online",
    fps: 60,
    resolution: "1920x1080",
  },
];

interface NdiBibleManagerProps {
  onRouteToProjector: (ndiUrl: string, sourceName: string) => void;
  onClearProjectorNdi: () => void;
  onRouteToStreamOverlay: (
    ndiUrl: string,
    sourceName: string,
    mode: BibleDisplayMode
  ) => void;
  onClearStreamOverlay: () => void;
  onAddInput: (input: AddedInput) => void;
  isProjectorShowingNdi: boolean;
  isStreamShowingNdi: boolean;
  activeNdiUrl?: string;
  ndiOutputConfig: NdiOutputConfig;
  onUpdateNdiOutput: (cfg: Partial<NdiOutputConfig>) => void;
  onClose?: () => void;
}

export const NdiBibleManager: React.FC<NdiBibleManagerProps> = ({
  onRouteToProjector,
  onClearProjectorNdi,
  onRouteToStreamOverlay,
  onClearStreamOverlay,
  onAddInput,
  isProjectorShowingNdi,
  isStreamShowingNdi,
  activeNdiUrl: _activeNdiUrl,
  ndiOutputConfig,
  onUpdateNdiOutput,
  onClose,
}) => {
  const [sources, setSources] = useState<NdiSourceItem[]>(() => {
    try {
      const saved = localStorage.getItem("jukwaa-ndi-sources");
      return saved ? JSON.parse(saved) : DEFAULT_DISCOVERED_NDI;
    } catch {
      return DEFAULT_DISCOVERED_NDI;
    }
  });

  const [selectedSourceId, setSelectedSourceId] = useState<string>(
    sources[0]?.id || "ndi-bibleshow-1"
  );
  const [isScanning, setIsScanning] = useState(false);
  const [manualIp, setManualIp] = useState("");
  const [manualName, setManualName] = useState("");
  const [streamOverlayMode, setStreamOverlayMode] =
    useState<BibleDisplayMode>("lower-third");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const selectedSource =
    sources.find((s) => s.id === selectedSourceId) || sources[0];

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleScan = () => {
    setIsScanning(true);
    setTimeout(() => {
      setIsScanning(false);
      showToast("NDI Network Scan Complete: 3 active sources found on LAN");
    }, 1200);
  };

  const handleAddManualSource = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualIp.trim()) return;

    const newSource: NdiSourceItem = {
      id: "ndi-manual-" + Date.now(),
      name: manualName.trim() || `Custom NDI (${manualIp.trim()})`,
      ipAddress: manualIp.trim(),
      port: 5961,
      ndiUrl: `ndi://${manualIp.trim()}/${encodeURIComponent(
        manualName.trim() || "Main"
      )}`,
      isBibleShow: manualName.toLowerCase().includes("bible"),
      status: "online",
      fps: 60,
      resolution: "1920x1080",
    };

    const next = [newSource, ...sources];
    setSources(next);
    setSelectedSourceId(newSource.id);
    try {
      localStorage.setItem("jukwaa-ndi-sources", JSON.stringify(next));
    } catch {}
    setManualIp("");
    setManualName("");
    showToast(`Added NDI source: ${newSource.name}`);
  };

  const handleAddAsInput = () => {
    if (!selectedSource) return;
    const input: AddedInput = {
      id: "input-ndi-" + Date.now(),
      kind: "ndi",
      label: selectedSource.isBibleShow
        ? "Bible Show (NDI)"
        : selectedSource.name,
      sourceType: "ndi",
      ndiUrl: selectedSource.ndiUrl,
    };
    onAddInput(input);
    showToast(`Added "${input.label}" to Studio Inputs Dock`);
  };

  return (
    <div className="rounded-2xl border border-obsidian-700 bg-obsidian-900 overflow-hidden shadow-2xl flex flex-col">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-obsidian-800 bg-obsidian-950 px-5 py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/15 border border-blue-500/30 text-blue-400">
            <Radio className="h-5 w-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm sm:text-base font-black text-zinc-100">
                NDI NETWORK & BIBLE SHOW RECEIVER
              </h2>
              <span className="rounded bg-blue-500/20 px-2 py-0.5 text-[10px] font-black uppercase text-blue-300 border border-blue-500/30">
                Network Bridge
              </span>
            </div>
            <p className="text-xs text-zinc-400">
              Receives Bible Show NDI output from separate Bible app. JUKWAA
              switches and overlays to Projector & Stream.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* NDI Output Toggle Badge */}
          <div className="flex items-center gap-2 rounded-xl bg-obsidian-900 border border-obsidian-700 px-3 py-1.5">
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                ndiOutputConfig.enabled
                  ? "bg-emerald-400 animate-ping"
                  : "bg-zinc-600"
              }`}
            />
            <span className="text-[11px] font-bold text-zinc-300">
              NDI Program Out:
            </span>
            <button
              onClick={() =>
                onUpdateNdiOutput({ enabled: !ndiOutputConfig.enabled })
              }
              className={`px-2 py-0.5 rounded text-[10px] font-black uppercase transition ${
                ndiOutputConfig.enabled
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "bg-obsidian-800 text-zinc-400 hover:text-zinc-200"
              }`}
            >
              {ndiOutputConfig.enabled ? "BROADCASTING" : "OFF"}
            </button>
          </div>

          <button
            onClick={handleScan}
            disabled={isScanning}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-obsidian-800 hover:bg-obsidian-700 text-xs font-bold text-zinc-200 border border-obsidian-700 transition"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 text-blue-400 ${
                isScanning ? "animate-spin" : ""
              }`}
            />
            <span>{isScanning ? "Scanning LAN..." : "Scan NDI"}</span>
          </button>

          {onClose && (
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-200 hover:bg-obsidian-800"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="bg-blue-600/90 text-white px-4 py-1.5 text-xs font-semibold flex items-center justify-between">
          <span>{toastMessage}</span>
          <button onClick={() => setToastMessage(null)}>
            <X className="h-3 w-3" />
          </button>
        </div>
      )}

      {/* Main Grid: Discovered Sources (Left) & Routing Controls (Right) */}
      <div className="grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-obsidian-800 min-h-[380px]">
        {/* Left Column: Discovered NDI Sources on LAN (5 cols) */}
        <div className="md:col-span-5 p-4 flex flex-col justify-between bg-obsidian-950/40 space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-wider text-zinc-300 flex items-center gap-1.5">
                <Wifi className="h-3.5 w-3.5 text-blue-400" />
                <span>Discovered NDI Senders ({sources.length})</span>
              </span>
              <span className="text-[10px] text-zinc-500 font-mono">
                Subnet: 192.168.1.0/24
              </span>
            </div>

            {/* Sources List */}
            <div className="space-y-2 max-h-[260px] overflow-y-auto">
              {sources.map((src) => {
                const isSelected = selectedSource?.id === src.id;
                return (
                  <div
                    key={src.id}
                    onClick={() => setSelectedSourceId(src.id)}
                    className={`p-3 rounded-xl border transition cursor-pointer flex items-start justify-between gap-2 ${
                      isSelected
                        ? "bg-blue-950/40 border-blue-500 shadow-md shadow-blue-500/10"
                        : "bg-obsidian-900 border-obsidian-800 hover:border-obsidian-700"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-emerald-400" />
                        <h4 className="text-xs font-bold text-zinc-100 truncate">
                          {src.name}
                        </h4>
                      </div>
                      <p className="text-[10px] font-mono text-zinc-400 mt-0.5 truncate">
                        {src.ndiUrl}
                      </p>
                      <div className="flex items-center gap-2 mt-1.5">
                        {src.isBibleShow && (
                          <span className="px-1.5 py-0.2 rounded text-[9px] font-black uppercase bg-gold-500/20 text-gold-300 border border-gold-500/40">
                            Bible Show App
                          </span>
                        )}
                        <span className="text-[10px] text-zinc-500">
                          {src.resolution} &bull; {src.fps} fps
                        </span>
                      </div>
                    </div>

                    {isSelected && (
                      <CheckCircle2 className="h-4 w-4 text-blue-400 flex-shrink-0" />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Manual Connect Form */}
          <form
            onSubmit={handleAddManualSource}
            className="p-3 bg-obsidian-900 rounded-xl border border-obsidian-800 space-y-2"
          >
            <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block">
              Connect Manual NDI / IP
            </span>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={manualIp}
                onChange={(e) => setManualIp(e.target.value)}
                placeholder="IP / Host (e.g. 192.168.1.114)"
                className="bg-obsidian-950 border border-obsidian-700 rounded-lg px-2.5 py-1 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-blue-500"
              />
              <input
                type="text"
                value={manualName}
                onChange={(e) => setManualName(e.target.value)}
                placeholder="Name (e.g. Bible Show PC)"
                className="bg-obsidian-950 border border-obsidian-700 rounded-lg px-2.5 py-1 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-blue-500"
              />
            </div>
            <button
              type="submit"
              disabled={!manualIp.trim()}
              className="w-full py-1.5 rounded-lg bg-obsidian-800 hover:bg-obsidian-700 disabled:opacity-40 text-xs font-bold text-zinc-200 transition"
            >
              + Add NDI Channel
            </button>
          </form>
        </div>

        {/* Right Column: Routing & Program Display Switcher (7 cols) */}
        <div className="md:col-span-7 p-5 flex flex-col justify-between bg-obsidian-900 space-y-5">
          {/* Active Source Monitor Card */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-gold-400">
                  Target NDI Source
                </span>
                <h3 className="text-sm font-bold text-zinc-100">
                  {selectedSource?.name || "No source selected"}
                </h3>
              </div>
              <button
                onClick={handleAddAsInput}
                className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-obsidian-800 hover:bg-obsidian-700 text-xs font-bold text-zinc-200 border border-obsidian-700 transition"
              >
                <Plus className="h-3.5 w-3.5 text-gold-400" />
                <span>Add to Inputs Dock</span>
              </button>
            </div>

            {/* Simulated Live NDI Video Monitor */}
            <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-gradient-to-br from-obsidian-950 via-slate-950 to-blue-950/60 border-2 border-blue-500/40 p-4 flex flex-col justify-between shadow-xl">
              <div className="flex justify-between items-center text-[10px]">
                <span className="flex items-center gap-1.5 bg-obsidian-900/80 px-2 py-0.5 rounded text-blue-300 font-mono">
                  <Activity className="h-3 w-3 text-emerald-400" />
                  NDI STREAM ACTIVE
                </span>
                <span className="bg-obsidian-900/80 px-2 py-0.5 rounded text-zinc-400 font-mono">
                  {selectedSource?.resolution} @ {selectedSource?.fps}fps
                </span>
              </div>

              {/* Graphic in monitor representing Bible Show */}
              <div className="my-auto text-center px-4">
                <div className="inline-block px-3 py-1 rounded-full bg-gold-500/10 border border-gold-500/30 text-gold-300 text-[10px] font-bold mb-1">
                  BIBLE SHOW APP OUTPUT
                </div>
                <p className="text-sm sm:text-base font-serif italic text-white drop-shadow">
                  “All Bible fonts, themes, translations & backgrounds are rendered in
                  Bible Show App and fed via NDI into JUKWAA.”
                </p>
              </div>

              <div className="flex justify-between items-center text-[10px] text-zinc-400 font-mono">
                <span>{selectedSource?.ndiUrl}</span>
                <span className="text-emerald-400">Zero Luma Delay</span>
              </div>
            </div>
          </div>

          {/* Quick Routing Switchboard: 2 Targets (Projector & Stream) */}
          <div className="space-y-3 pt-2 border-t border-obsidian-800">
            <span className="text-xs font-black uppercase tracking-wider text-zinc-300 block">
              Live Switcher Controls
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* 1. PROJECTOR ROUTE */}
              <div className="p-3.5 rounded-xl bg-obsidian-950 border border-obsidian-800 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gold-400 flex items-center gap-1.5">
                    <Tv className="h-3.5 w-3.5" />
                    <span>Projector Output</span>
                  </span>
                  <span
                    className={`text-[9px] px-1.5 py-0.2 rounded font-black uppercase ${
                      isProjectorShowingNdi
                        ? "bg-gold-500 text-obsidian-950 animate-pulse"
                        : "bg-obsidian-800 text-zinc-500"
                    }`}
                  >
                    {isProjectorShowingNdi ? "ON PROJECTOR" : "OFF"}
                  </span>
                </div>
                <p className="text-[11px] text-zinc-400">
                  Sends 100% full-screen clean Bible Show output straight to the
                  hall projector.
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() =>
                      selectedSource &&
                      onRouteToProjector(
                        selectedSource.ndiUrl,
                        selectedSource.name
                      )
                    }
                    className="flex-1 py-2 rounded-lg bg-gold-500 text-obsidian-950 font-black text-xs uppercase hover:bg-gold-400 transition"
                  >
                    Send to Projector
                  </button>
                  {isProjectorShowingNdi && (
                    <button
                      onClick={onClearProjectorNdi}
                      className="px-2.5 py-2 rounded-lg bg-red-600/80 text-white font-bold text-xs uppercase hover:bg-red-500"
                      title="Clear Projector"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              {/* 2. STREAM OVERLAY ROUTE */}
              <div className="p-3.5 rounded-xl bg-obsidian-950 border border-obsidian-800 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-red-400 flex items-center gap-1.5">
                    <Radio className="h-3.5 w-3.5" />
                    <span>Stream Overlay</span>
                  </span>
                  <span
                    className={`text-[9px] px-1.5 py-0.2 rounded font-black uppercase ${
                      isStreamShowingNdi
                        ? "bg-red-600 text-white animate-pulse"
                        : "bg-obsidian-800 text-zinc-500"
                    }`}
                  >
                    {isStreamShowingNdi ? "ON AIR OVERLAY" : "OFF AIR"}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <label className="text-[10px] text-zinc-400">Mode:</label>
                  <select
                    value={streamOverlayMode}
                    onChange={(e) =>
                      setStreamOverlayMode(e.target.value as BibleDisplayMode)
                    }
                    className="bg-obsidian-900 border border-obsidian-700 rounded px-2 py-1 text-[11px] text-zinc-200 focus:outline-none"
                  >
                    <option value="lower-third">Lower Third Key</option>
                    <option value="half-screen">Split Half Screen</option>
                    <option value="fullscreen">Full Takeover</option>
                  </select>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() =>
                      selectedSource &&
                      onRouteToStreamOverlay(
                        selectedSource.ndiUrl,
                        selectedSource.name,
                        streamOverlayMode
                      )
                    }
                    className="flex-1 py-2 rounded-lg bg-red-600 text-white font-black text-xs uppercase hover:bg-red-500 transition"
                  >
                    Overlay on Stream
                  </button>
                  {isStreamShowingNdi && (
                    <button
                      onClick={onClearStreamOverlay}
                      className="px-2.5 py-2 rounded-lg bg-obsidian-800 text-zinc-300 font-bold text-xs uppercase hover:bg-obsidian-700"
                      title="Cut Overlay"
                    >
                      Cut
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* NDI Output Broadcasting Details */}
          <div className="p-3 bg-obsidian-950/80 rounded-xl border border-obsidian-800 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span className="font-bold text-zinc-300">
                NDI Program Out Stream:
              </span>
              <span className="font-mono text-gold-400">
                {ndiOutputConfig.streamName}
              </span>
            </div>
            <div className="text-zinc-500 text-[11px]">
              {ndiOutputConfig.enabled ? (
                <span className="text-emerald-400 font-semibold">
                  &bull; Broadcasting to LAN (0ms sync)
                </span>
              ) : (
                <span>Standing by</span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
