import React, { useState } from "react";
import { Check, Eye, EyeOff, Globe, Radio, X } from "lucide-react";
import { SocialDestination, StreamEncoderConfig } from "../types/broadcast";

interface StreamSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  destinations: SocialDestination[];
  onSaveDestinations: (next: SocialDestination[]) => void;
  encoder: StreamEncoderConfig;
  onSaveEncoder: (next: StreamEncoderConfig) => void;
}

const PLATFORM_BADGES: Record<string, { short: string; color: string }> = {
  youtube: { short: "YT", color: "bg-red-600 text-white" },
  facebook: { short: "FB", color: "bg-blue-600 text-white" },
  tiktok: { short: "TT", color: "bg-zinc-100 text-black" },
  instagram: { short: "IG", color: "bg-pink-600 text-white" },
  x: { short: "X", color: "bg-zinc-800 text-white border border-zinc-600" },
  custom: { short: "RTMP", color: "bg-gold-500 text-obsidian-950" },
};

export const StreamSettingsModal: React.FC<StreamSettingsModalProps> = ({
  isOpen,
  onClose,
  destinations,
  onSaveDestinations,
  encoder,
  onSaveEncoder,
}) => {
  const [draftDestinations, setDraftDestinations] = useState<SocialDestination[]>(destinations);
  const [draftEncoder, setDraftEncoder] = useState<StreamEncoderConfig>(encoder);
  const [visibleKeys, setVisibleKeys] = useState<Record<string, boolean>>({});

  if (!isOpen) return null;

  const updateDest = (id: string, patch: Partial<SocialDestination>) => {
    setDraftDestinations((prev) =>
      prev.map((d) => (d.id === id ? { ...d, ...patch } : d))
    );
  };

  const toggleKeyVisibility = (id: string) => {
    setVisibleKeys((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSave = () => {
    onSaveDestinations(draftDestinations);
    onSaveEncoder(draftEncoder);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-obsidian-700 bg-obsidian-900 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-obsidian-700 px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-600/20 text-red-400">
              <Radio className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-black uppercase tracking-wider text-zinc-100">
                Social Stream Destinations & Quality
              </h2>
              <p className="text-[11px] text-zinc-400">
                Configure RTMP URL & Stream Keys for YouTube, Facebook, TikTok, Instagram, X, and Custom
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-obsidian-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {/* Encoder / Quality Bar */}
          <div className="grid grid-cols-1 gap-3 rounded-xl border border-obsidian-700 bg-obsidian-950/70 p-3.5 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                Stream Resolution & FPS
              </label>
              <select
                value={draftEncoder.resolution}
                onChange={(e) =>
                  setDraftEncoder({
                    ...draftEncoder,
                    resolution: e.target.value as StreamEncoderConfig["resolution"],
                  })
                }
                className="w-full rounded-lg border border-obsidian-700 bg-obsidian-800 px-2.5 py-2 text-xs text-zinc-200 outline-none focus:border-gold-500"
              >
                <option value="1080p60">1080p Full HD • 60 FPS</option>
                <option value="1080p30">1080p Full HD • 30 FPS</option>
                <option value="720p30">720p HD • 30 FPS (Low Bandwidth)</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                Video Bitrate (kbps)
              </label>
              <select
                value={draftEncoder.bitrateKbps}
                onChange={(e) =>
                  setDraftEncoder({ ...draftEncoder, bitrateKbps: Number(e.target.value) })
                }
                className="w-full rounded-lg border border-obsidian-700 bg-obsidian-800 px-2.5 py-2 text-xs text-zinc-200 outline-none focus:border-gold-500"
              >
                <option value={6000}>6000 kbps (High Quality)</option>
                <option value={4500}>4500 kbps (Recommended 1080p)</option>
                <option value={3000}>3000 kbps (Standard 720p)</option>
                <option value={1800}>1800 kbps (Mobile / 4G)</option>
              </select>
            </div>
          </div>

          {/* Platforms Grid */}
          {/* NDI Output Broadcasting Section (LAN) */}
          <div className="rounded-xl border border-blue-500/40 bg-gradient-to-r from-blue-950/30 via-obsidian-950 to-obsidian-950 p-4 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Radio className="h-4 w-4 text-blue-400 animate-pulse" />
                <span className="text-xs font-black uppercase tracking-wider text-blue-300">
                  NDI Output Broadcasting (Local LAN)
                </span>
              </div>
              <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-400 border border-emerald-500/30">
                LAN Ready &bull; 1080p60 NDI
              </span>
            </div>
            <p className="text-[11px] text-zinc-400">
              Broadcasts JUKWAA Program Feed as <strong className="text-blue-300 font-mono">ndi://JUKWAA-LIVE/Program Output</strong> over the church network.
              Overflow rooms, nursery displays, or other vMix/OBS computers can capture this stream with zero delay.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {draftDestinations.map((dest) => {
              const badge = PLATFORM_BADGES[dest.id] || {
                short: "LIVE",
                color: "bg-zinc-700 text-white",
              };
              const isKeyVisible = !!visibleKeys[dest.id];

              return (
                <div
                  key={dest.id}
                  className={`rounded-xl border p-3.5 transition ${
                    dest.enabled
                      ? "border-gold-500/60 bg-obsidian-800/60"
                      : "border-obsidian-700 bg-obsidian-950/60"
                  }`}
                >
                  <div className="mb-2.5 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span
                        className={`flex h-6 min-w-[28px] items-center justify-center rounded px-1.5 text-[10px] font-black ${badge.color}`}
                      >
                        {badge.short}
                      </span>
                      <span className="text-xs font-bold text-zinc-100">{dest.name}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => updateDest(dest.id, { enabled: !dest.enabled })}
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase transition ${
                        dest.enabled
                          ? "bg-emerald-500 text-obsidian-950"
                          : "bg-obsidian-800 text-zinc-400 hover:text-zinc-200"
                      }`}
                    >
                      {dest.enabled ? "Enabled" : "Off"}
                    </button>
                  </div>

                  <div className="space-y-2">
                    <div>
                      <label className="mb-0.5 flex items-center gap-1 text-[10px] font-semibold text-zinc-400">
                        <Globe className="h-3 w-3" />
                        RTMP / Server URL
                      </label>
                      <input
                        type="text"
                        value={dest.rtmpUrl}
                        onChange={(e) => updateDest(dest.id, { rtmpUrl: e.target.value })}
                        placeholder="rtmp://..."
                        className="w-full rounded-md border border-obsidian-700 bg-obsidian-950 px-2.5 py-1.5 font-mono text-[11px] text-zinc-200 outline-none focus:border-gold-500"
                      />
                    </div>

                    <div>
                      <label className="mb-0.5 block text-[10px] font-semibold text-zinc-400">
                        Stream Key
                      </label>
                      <div className="flex items-center gap-1">
                        <input
                          type={isKeyVisible ? "text" : "password"}
                          value={dest.streamKey}
                          onChange={(e) => updateDest(dest.id, { streamKey: e.target.value })}
                          placeholder="Paste stream key..."
                          className="w-full rounded-md border border-obsidian-700 bg-obsidian-950 px-2.5 py-1.5 font-mono text-[11px] text-zinc-200 outline-none focus:border-gold-500"
                        />
                        <button
                          type="button"
                          onClick={() => toggleKeyVisibility(dest.id)}
                          className="rounded-md border border-obsidian-700 bg-obsidian-800 p-1.5 text-zinc-400 hover:text-zinc-200"
                          title={isKeyVisible ? "Hide stream key" : "Show stream key"}
                        >
                          {isKeyVisible ? (
                            <EyeOff className="h-3.5 w-3.5" />
                          ) : (
                            <Eye className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-obsidian-700 bg-obsidian-950/60 px-5 py-3">
          <p className="text-[11px] text-zinc-500">
            Settings are saved locally on this machine.
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-obsidian-700 bg-obsidian-800 px-3.5 py-1.5 text-xs font-semibold text-zinc-300 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="flex items-center gap-1.5 rounded-lg bg-gold-500 px-4 py-1.5 text-xs font-black uppercase tracking-wider text-obsidian-950 hover:bg-gold-400"
            >
              <Check className="h-3.5 w-3.5" />
              Save Settings
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
