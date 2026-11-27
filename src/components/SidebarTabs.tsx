import React, { useState } from "react";
import {
  BookOpen,
  ExternalLink,
  Layers,
  Mic,
  MicOff,
  Monitor,
  Radio,
  Settings,
  Tv,
  Volume2,
} from "lucide-react";
import {
  AddedInput,
  BibleDisplayMode,
  LowerThirdItem,
  OutputConfig,
  SocialDestination,
  StreamEncoderConfig,
} from "../types/broadcast";

export type SidebarTabId = "stream" | "audio" | "overlays" | "projector" | "ndi";

interface SidebarTabsProps {
  activeTab: SidebarTabId | null;
  onSelectTab: (tab: SidebarTabId | null) => void;
  // Streaming props
  destinations: SocialDestination[];
  onUpdateDestinations: (d: SocialDestination[]) => void;
  encoder: StreamEncoderConfig;
  onUpdateEncoder: (e: StreamEncoderConfig) => void;
  // Audio props
  audioLevel: number;
  micMuted: boolean;
  onToggleMicMute: () => void;
  inputs: AddedInput[];
  // Overlays props
  lowerThirds: LowerThirdItem[];
  onUpdateLowerThirds: (items: LowerThirdItem[]) => void;
  // Projector props
  projectorConfig: OutputConfig;
  isProjecting: boolean;
  onOpenProjector: () => void;
  onToggleFreeze: () => void;
  isFrozen: boolean;
  onToggleBlackout: () => void;
  isBlackout: boolean;
  onOpenDisplaySelector: () => void;
  // NDI Bible Show props
  activeNdiUrl: string;
  onRouteNdiToProjector: (url: string, name: string) => void;
  onClearProjectorNdi: () => void;
  onRouteNdiToStreamOverlay: (url: string, name: string, mode: BibleDisplayMode) => void;
  onClearStreamOverlay: () => void;
  isNdiOnProjector: boolean;
  isNdiOnStream: boolean;
  // Bible Lower Third quick toggles
  onToggleBiblePreview: (mode: BibleDisplayMode) => void;
  onToggleBibleProgram: (mode: BibleDisplayMode) => void;
  biblePreviewActive: boolean;
  bibleProgramActive: boolean;
  biblePreviewMode: BibleDisplayMode;
  bibleProgramMode: BibleDisplayMode;
}

export const SidebarTabs: React.FC<SidebarTabsProps> = ({
  activeTab,
  onSelectTab,
  destinations,
  onUpdateDestinations,
  encoder,
  onUpdateEncoder,
  audioLevel,
  micMuted,
  onToggleMicMute,
  inputs,
  lowerThirds,
  onUpdateLowerThirds,
  onOpenProjector,
  onToggleFreeze,
  isFrozen,
  onToggleBlackout,
  isBlackout,
  onOpenDisplaySelector,
  activeNdiUrl,
  onRouteNdiToProjector,
  onClearProjectorNdi,
  onRouteNdiToStreamOverlay,
  onClearStreamOverlay,
  isNdiOnProjector,
  isNdiOnStream,
  onToggleBiblePreview,
  onToggleBibleProgram,
  biblePreviewActive,
  bibleProgramActive,
  biblePreviewMode,
  bibleProgramMode,
}) => {
  const [newLowerThirdText, setNewLowerThirdText] = useState("");
  const [newLowerThirdSub, setNewLowerThirdSub] = useState("");

  const tabs: Array<{ id: SidebarTabId; label: string; icon: React.ElementType }> = [
    { id: "stream", label: "Stream", icon: Radio },
    { id: "audio", label: "Audio", icon: Volume2 },
    { id: "overlays", label: "Overlays", icon: Layers },
    { id: "projector", label: "Projector", icon: Monitor },
    { id: "ndi", label: "Bible NDI", icon: Tv },
  ];

  const handleToggleDestination = (id: string) => {
    onUpdateDestinations(
      destinations.map((d) => (d.id === id ? { ...d, enabled: !d.enabled } : d))
    );
  };

  const handleUpdateStreamKey = (id: string, key: string) => {
    onUpdateDestinations(
      destinations.map((d) => (d.id === id ? { ...d, streamKey: key } : d))
    );
  };

  const handleToggleLowerThird = (id: string) => {
    onUpdateLowerThirds(
      lowerThirds.map((lt) => (lt.id === id ? { ...lt, visible: !lt.visible } : lt))
    );
  };

  const handleAddLowerThird = () => {
    if (!newLowerThirdText.trim()) return;
    const newItem: LowerThirdItem = {
      id: `lt-${Date.now()}`,
      style: "bar-left",
      theme: "gold",
      primaryText: newLowerThirdText.trim(),
      secondaryText: newLowerThirdSub.trim(),
      visible: true,
    };
    onUpdateLowerThirds([...lowerThirds, newItem]);
    setNewLowerThirdText("");
    setNewLowerThirdSub("");
  };

  return (
    <aside className="flex flex-col rounded-xl border border-obsidian-800 bg-obsidian-900/95 overflow-hidden shadow-xl w-full xl:w-80 shrink-0">
      {/* Tab Buttons Header */}
      <div className="grid grid-cols-5 border-b border-obsidian-800 bg-obsidian-950 p-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTab(isActive ? null : tab.id)}
              className={`flex flex-col items-center justify-center gap-1 rounded-lg py-2 px-1 text-center transition ${
                isActive
                  ? "bg-gold-500 text-obsidian-950 font-black shadow-md"
                  : "text-zinc-400 hover:bg-obsidian-850 hover:text-zinc-200"
              }`}
              title={tab.label}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="text-[10px] font-bold leading-none">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content Drawer (Only active tab is open) */}
      {activeTab && (
        <div className="flex flex-col p-3.5 max-h-[560px] overflow-y-auto space-y-4">
          {/* TAB 1: STREAM */}
          {activeTab === "stream" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-obsidian-800 pb-2">
                <span className="text-xs font-black uppercase tracking-wider text-gold-300">
                  Stream Output Settings
                </span>
                <span className="rounded bg-red-600/20 px-1.5 py-0.5 text-[9px] font-bold uppercase text-red-300 font-mono">
                  RTMP Multi-Cast
                </span>
              </div>

              {/* Encoder Quality */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                  Video Encoder Quality:
                </label>
                <div className="grid grid-cols-3 gap-1">
                  {(["1080p60", "1080p30", "720p30"] as const).map((res) => (
                    <button
                      key={res}
                      type="button"
                      onClick={() => onUpdateEncoder({ ...encoder, resolution: res })}
                      className={`rounded border py-1.5 text-[10px] font-bold transition ${
                        encoder.resolution === res
                          ? "border-gold-500 bg-gold-500/20 text-gold-300 font-black"
                          : "border-obsidian-700 bg-obsidian-950 text-zinc-400 hover:border-obsidian-600"
                      }`}
                    >
                      {res}
                    </button>
                  ))}
                </div>
              </div>

              {/* Bitrate */}
              <div className="space-y-1 rounded-lg border border-obsidian-800 bg-obsidian-950 p-2.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-bold text-zinc-300">Target Bitrate:</span>
                  <span className="font-mono text-gold-400 font-bold">{encoder.bitrateKbps} Kbps</span>
                </div>
                <input
                  type="range"
                  min={2000}
                  max={9000}
                  step={250}
                  value={encoder.bitrateKbps}
                  onChange={(e) =>
                    onUpdateEncoder({ ...encoder, bitrateKbps: parseInt(e.target.value, 10) })
                  }
                  className="h-1.5 w-full cursor-pointer accent-gold-500"
                />
              </div>

              {/* Destinations List */}
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                  Stream Destinations:
                </label>
                {destinations.map((d) => (
                  <div
                    key={d.id}
                    className="flex flex-col gap-2 rounded-xl border border-obsidian-800 bg-obsidian-950 p-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-zinc-200">{d.name}</span>
                      <button
                        type="button"
                        onClick={() => handleToggleDestination(d.id)}
                        className={`rounded-full px-2 py-0.5 text-[9px] font-black uppercase transition ${
                          d.enabled
                            ? "bg-emerald-500 text-obsidian-950"
                            : "bg-obsidian-800 text-zinc-500"
                        }`}
                      >
                        {d.enabled ? "Enabled" : "Off"}
                      </button>
                    </div>
                    {d.enabled && (
                      <input
                        type="password"
                        placeholder="Paste Stream Key..."
                        value={d.streamKey}
                        onChange={(e) => handleUpdateStreamKey(d.id, e.target.value)}
                        className="w-full rounded border border-obsidian-700 bg-obsidian-900 px-2 py-1 font-mono text-[11px] text-zinc-200 outline-none focus:border-gold-500"
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 2: AUDIO */}
          {activeTab === "audio" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-obsidian-800 pb-2">
                <span className="text-xs font-black uppercase tracking-wider text-gold-300">
                  Audio Mixer & Channels
                </span>
                <button
                  type="button"
                  onClick={onToggleMicMute}
                  className={`flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-bold transition ${
                    micMuted ? "bg-red-600 text-white" : "bg-emerald-500/20 text-emerald-300"
                  }`}
                >
                  {micMuted ? <MicOff className="h-3 w-3" /> : <Mic className="h-3 w-3" />}
                  {micMuted ? "Muted" : "Live"}
                </button>
              </div>

              {/* Master Volume VU */}
              <div className="rounded-xl border border-obsidian-800 bg-obsidian-950 p-3 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-zinc-200">MASTER OUTPUT</span>
                  <span className="font-mono text-emerald-400 font-bold">{audioLevel}%</span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-black">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-amber-400 to-red-500 transition-all duration-75"
                    style={{ width: `${audioLevel}%` }}
                  />
                </div>
              </div>

              {/* Audio Channels */}
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                  Active Audio Feeds:
                </label>
                {inputs
                  .filter((i) => i.sourceType === "webcam" || i.sourceType === "audio" || i.sourceType === "call")
                  .map((inp) => (
                    <div
                      key={inp.id}
                      className="flex items-center justify-between rounded-lg border border-obsidian-800 bg-obsidian-950 p-2"
                    >
                      <div className="flex items-center gap-2">
                        <Volume2 className="h-3.5 w-3.5 text-gold-400" />
                        <span className="truncate text-xs font-semibold text-zinc-200 max-w-[140px]">
                          {inp.label}
                        </span>
                      </div>
                      <span className="font-mono text-[10px] text-emerald-400">0.0 dB</span>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* TAB 3: OVERLAYS */}
          {activeTab === "overlays" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-obsidian-800 pb-2">
                <span className="text-xs font-black uppercase tracking-wider text-gold-300">
                  Broadcast Overlays & Titles
                </span>
                <span className="text-[10px] text-zinc-500">Lower Thirds</span>
              </div>

              {/* Add Custom Lower Third */}
              <div className="space-y-2 rounded-xl border border-obsidian-800 bg-obsidian-950 p-2.5">
                <input
                  type="text"
                  placeholder="Speaker Name / Title..."
                  value={newLowerThirdText}
                  onChange={(e) => setNewLowerThirdText(e.target.value)}
                  className="w-full rounded border border-obsidian-700 bg-obsidian-900 px-2 py-1 text-xs text-zinc-200 outline-none focus:border-gold-500"
                />
                <input
                  type="text"
                  placeholder="Subtitle (e.g. Senior Pastor / Guest)..."
                  value={newLowerThirdSub}
                  onChange={(e) => setNewLowerThirdSub(e.target.value)}
                  className="w-full rounded border border-obsidian-700 bg-obsidian-900 px-2 py-1 text-xs text-zinc-200 outline-none focus:border-gold-500"
                />
                <button
                  type="button"
                  onClick={handleAddLowerThird}
                  className="w-full rounded-lg bg-gold-500 py-1.5 text-xs font-black uppercase tracking-wider text-obsidian-950 hover:bg-gold-400 active:scale-95"
                >
                  + Add Lower Third
                </button>
              </div>

              {/* Overlays List */}
              <div className="space-y-1.5">
                {lowerThirds.map((lt) => (
                  <div
                    key={lt.id}
                    className={`flex items-center justify-between rounded-lg border p-2 transition ${
                      lt.visible
                        ? "border-gold-500 bg-gold-500/10 text-gold-300"
                        : "border-obsidian-800 bg-obsidian-950 text-zinc-400"
                    }`}
                  >
                    <div className="truncate pr-2">
                      <p className="text-xs font-bold truncate">{lt.primaryText}</p>
                      {lt.secondaryText && (
                        <p className="text-[10px] text-zinc-500 truncate">{lt.secondaryText}</p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleToggleLowerThird(lt.id)}
                      className={`rounded px-2 py-1 text-[10px] font-black uppercase transition ${
                        lt.visible ? "bg-gold-500 text-obsidian-950" : "bg-obsidian-800 text-zinc-400"
                      }`}
                    >
                      {lt.visible ? "ON" : "OFF"}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: PROJECTOR */}
          {activeTab === "projector" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-obsidian-800 pb-2">
                <span className="text-xs font-black uppercase tracking-wider text-gold-300">
                  Projector Screen Control
                </span>
                <span className="text-[10px] text-zinc-500">Hall Output</span>
              </div>

              {/* Monitor Selector Button */}
              <button
                type="button"
                onClick={onOpenDisplaySelector}
                className="flex w-full items-center justify-between rounded-xl border border-gold-500/40 bg-gold-500/10 p-3 text-left transition hover:bg-gold-500/20"
              >
                <div className="flex items-center gap-2">
                  <Monitor className="h-4 w-4 text-gold-400" />
                  <div>
                    <p className="text-xs font-bold text-zinc-200">Choose Display Monitor</p>
                    <p className="text-[10px] text-zinc-400">Display 1 (Control) vs Display 2 (Projector)</p>
                  </div>
                </div>
                <Settings className="h-3.5 w-3.5 text-gold-400" />
              </button>

              {/* Quick Actions */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={onToggleFreeze}
                  className={`rounded-xl border p-2.5 text-center text-xs font-bold transition ${
                    isFrozen
                      ? "border-blue-500 bg-blue-500/20 text-blue-300"
                      : "border-obsidian-800 bg-obsidian-950 text-zinc-300 hover:border-zinc-700"
                  }`}
                >
                  <span className="block text-sm">❄️</span>
                  {isFrozen ? "Unfreeze Frame" : "Freeze Projector"}
                </button>

                <button
                  type="button"
                  onClick={onToggleBlackout}
                  className={`rounded-xl border p-2.5 text-center text-xs font-bold transition ${
                    isBlackout
                      ? "border-red-500 bg-red-600 text-white animate-pulse"
                      : "border-obsidian-800 bg-obsidian-950 text-zinc-300 hover:border-zinc-700"
                  }`}
                >
                  <span className="block text-sm">⬛</span>
                  {isBlackout ? "Blackout Active" : "Blackout Hall"}
                </button>
              </div>

              <button
                type="button"
                onClick={onOpenProjector}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gold-500 py-2.5 text-xs font-black uppercase tracking-wider text-obsidian-950 shadow hover:bg-gold-400 active:scale-95"
              >
                <ExternalLink className="h-4 w-4" />
                Open Projector Window
              </button>
            </div>
          )}

          {/* TAB 5: BIBLE NDI (Clean Receiver Box) */}
          {activeTab === "ndi" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-obsidian-800 pb-2">
                <span className="text-xs font-black uppercase tracking-wider text-blue-300">
                  Bible Show NDI Receiver
                </span>
                <span className="rounded bg-blue-500/20 px-1.5 py-0.5 text-[9px] font-mono text-blue-300">
                  NDI Network
                </span>
              </div>

              {/* Status Box */}
              <div className="rounded-xl border border-blue-500/40 bg-gradient-to-br from-blue-950/40 via-obsidian-950 to-obsidian-900 p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-xs font-bold text-zinc-100">Bible Show Live Stream</span>
                  </div>
                  <span className="font-mono text-[9px] text-zinc-400">1080p60</span>
                </div>
                <p className="font-mono text-[10px] text-blue-300 break-all bg-black/50 p-1.5 rounded">
                  {activeNdiUrl || "ndi://BIBLESHOW-PC/Bible Show Output"}
                </p>
                <p className="text-[10px] text-zinc-400 leading-relaxed">
                  Bible verses, translations & fonts are rendered in the separate Bible Show App and received over low-latency NDI network.
                </p>
              </div>

              {/* ── Bible Lower Third on Camera ── */}
              <div className="space-y-3 rounded-xl border border-blue-500/30 bg-blue-950/20 p-3">
                <div className="flex items-center gap-2 border-b border-obsidian-800 pb-2">
                  <BookOpen className="h-3.5 w-3.5 text-blue-400" />
                  <span className="text-[11px] font-black uppercase tracking-wider text-blue-200">
                    Bible as Lower Third on Camera
                  </span>
                </div>

                {/* Preview Toggle */}
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-bold text-zinc-200">Show on PREVIEW</p>
                    <p className="text-[9px] text-zinc-500">Overlay Bible on the left (Prepare) screen</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleBiblePreview(biblePreviewMode)}
                    className={`rounded-lg px-3 py-1 text-[10px] font-black uppercase transition ${
                      biblePreviewActive
                        ? "bg-blue-600 text-white shadow"
                        : "border border-obsidian-700 bg-obsidian-900 text-zinc-400 hover:border-blue-500 hover:text-blue-300"
                    }`}
                  >
                    {biblePreviewActive ? "ON" : "OFF"}
                  </button>
                </div>

                {/* Program Toggle */}
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-bold text-zinc-200">Show on PROGRAM (Live)</p>
                    <p className="text-[9px] text-zinc-500">Overlay Bible on the right (Stream) screen</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleBibleProgram(bibleProgramMode)}
                    className={`rounded-lg px-3 py-1 text-[10px] font-black uppercase transition ${
                      bibleProgramActive
                        ? "bg-blue-600 text-white shadow live-pulse"
                        : "border border-obsidian-700 bg-obsidian-900 text-zinc-400 hover:border-blue-500 hover:text-blue-300"
                    }`}
                  >
                    {bibleProgramActive ? "ON AIR" : "OFF"}
                  </button>
                </div>

                {/* Display Mode Selector */}
                <div className="space-y-1.5">
                  <p className="text-[9px] font-black uppercase tracking-wider text-zinc-500">Display Mode</p>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(["lower-third", "half-screen", "fullscreen"] as BibleDisplayMode[]).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => {
                          if (biblePreviewActive) onToggleBiblePreview(m);
                          if (bibleProgramActive) onToggleBibleProgram(m);
                          if (!biblePreviewActive && !bibleProgramActive) onToggleBibleProgram(m);
                        }}
                        className={`rounded-lg border py-1.5 text-center text-[9px] font-bold uppercase transition ${
                          (biblePreviewMode === m && biblePreviewActive) || (bibleProgramMode === m && bibleProgramActive)
                            ? "border-blue-500 bg-blue-600 text-white shadow"
                            : "border-obsidian-700 bg-obsidian-950 text-zinc-400 hover:border-zinc-600"
                        }`}
                        title={m === "lower-third" ? "Lower 30% — camera stays visible above" : m === "half-screen" ? "Bottom 50% — split view" : "Full screen — Bible fills entire output"}
                      >
                        {m === "lower-third" ? "Lower ⅓" : m === "half-screen" ? "Half ½" : "Full"}
                      </button>
                    ))}
                  </div>
                  <p className="text-[9px] text-zinc-600 leading-relaxed">
                    Lower ⅓ = Camera + Bible banner. Half = split view. Full = Bible fills screen.
                  </p>
                </div>
              </div>

              {/* Quick Route Controls */}
              <div className="space-y-2">
                <p className="text-[9px] font-black uppercase tracking-wider text-zinc-500">Route to Output</p>
                <button
                  type="button"
                  onClick={() =>
                    isNdiOnProjector
                      ? onClearProjectorNdi()
                      : onRouteNdiToProjector(activeNdiUrl || "ndi://BIBLESHOW-PC/Bible Show Output", "Bible Show")
                  }
                  className={`w-full rounded-xl py-2 px-3 text-xs font-bold transition flex items-center justify-between ${
                    isNdiOnProjector
                      ? "bg-blue-600 text-white shadow-lg"
                      : "border border-obsidian-700 bg-obsidian-950 text-zinc-300 hover:border-blue-500"
                  }`}
                >
                  <span>Route Bible to Projector</span>
                  <span className="text-[10px] uppercase font-black font-mono">
                    {isNdiOnProjector ? "ON PROJECTOR" : "SEND"}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    isNdiOnStream
                      ? onClearStreamOverlay()
                      : onRouteNdiToStreamOverlay(activeNdiUrl || "ndi://BIBLESHOW-PC/Bible Show Output", "Bible Show", "lower-third")
                  }
                  className={`w-full rounded-xl py-2 px-3 text-xs font-bold transition flex items-center justify-between ${
                    isNdiOnStream
                      ? "bg-emerald-600 text-white shadow-lg"
                      : "border border-obsidian-700 bg-obsidian-950 text-zinc-300 hover:border-emerald-500"
                  }`}
                >
                  <span>Overlay Bible on Stream (Lower Third)</span>
                  <span className="text-[10px] uppercase font-black font-mono">
                    {isNdiOnStream ? "ON STREAM" : "SEND"}
                  </span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </aside>
  );
};
