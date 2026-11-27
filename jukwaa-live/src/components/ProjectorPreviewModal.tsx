import React from "react";
import {
  CheckCircle,
  ExternalLink,
  Tv,
  X,
} from "lucide-react";
import { OutputConfig } from "../types/broadcast";

interface ProjectorPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  streamConfig: OutputConfig;
  projectorConfig: OutputConfig;
  isLive: boolean;
  isProjectorFrozen: boolean;
  onToggleFreeze: () => void;
  onToggleBlackoutProjector: () => void;
  onToggleBlackoutStream: () => void;
  onOpenProjectorWindow: () => void;
}

export const ProjectorPreviewModal: React.FC<ProjectorPreviewModalProps> = ({
  isOpen,
  onClose,
  streamConfig,
  projectorConfig,
  isLive,
  isProjectorFrozen,
  onToggleFreeze,
  onToggleBlackoutProjector,
  onToggleBlackoutStream,
  onOpenProjectorWindow,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-obsidian-900 border border-obsidian-700 rounded-3xl max-w-5xl w-full overflow-hidden shadow-2xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-obsidian-800 bg-obsidian-950 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold-500/15 border border-gold-500/30 text-gold-400">
              <Tv className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-black text-zinc-100">
                  DUAL-OUTPUT PREVIEW CONSOLE
                </h2>
                <span className="rounded bg-gold-500/20 px-2 py-0.5 text-[10px] font-bold text-gold-300 border border-gold-500/30">
                  vMix + ProPresenter Mode
                </span>
              </div>
              <p className="text-xs text-zinc-400">
                Comparing Online Live Stream vs. Sanctuary Hall Projector in real-time.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onOpenProjectorWindow}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gold-500 text-obsidian-950 font-black text-xs uppercase shadow-md shadow-gold-500/20 hover:bg-gold-400 transition"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>Pop Out Projector Window</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-200 hover:bg-obsidian-800 transition"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Dual Screen Comparison */}
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6 bg-obsidian-950/60">
          {/* Screen 1: Stream Output */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className={`h-2.5 w-2.5 rounded-full ${isLive ? "bg-red-500 animate-pulse" : "bg-zinc-500"}`} />
                <span className="text-xs font-black uppercase tracking-wider text-red-400">
                  1. ONLINE STREAM (YouTube / Facebook / TikTok)
                </span>
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded bg-red-950/60 text-red-300 border border-red-500/30 font-bold">
                {isLive ? "LIVE BROADCAST" : "STANDBY"}
              </span>
            </div>

            <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-black border-2 border-red-500/40 p-4 flex flex-col justify-between shadow-xl">
              {streamConfig.blackout ? (
                <div className="m-auto text-center text-zinc-600 font-mono text-xs">
                  [ STREAM BLACKOUT ACTIVE ]
                </div>
              ) : (
                <>
                  <div className="flex justify-between items-center text-[10px] text-zinc-400">
                    <span className="bg-obsidian-900/80 px-2 py-0.5 rounded font-mono">
                      Layout: {streamConfig.layout}
                    </span>
                    <span className="bg-obsidian-900/80 px-2 py-0.5 rounded font-mono">
                      Source: {streamConfig.primarySource}
                    </span>
                  </div>

                  {/* Overlays / Captions */}
                  <div className="m-auto text-center">
                    {streamConfig.projectionSlide?.visible && (
                      <div className="p-2.5 rounded-xl bg-obsidian-950/80 backdrop-blur-md border border-white/10 max-w-sm">
                        <p className="text-xs font-bold text-gold-300">
                          {streamConfig.projectionSlide.title}
                        </p>
                        <p className="text-[11px] text-zinc-200 line-clamp-2">
                          {streamConfig.projectionSlide.text}
                        </p>
                      </div>
                    )}
                    {streamConfig.bible?.visible && (
                      <div className="p-2 rounded-xl bg-obsidian-950/85 backdrop-blur-md border border-gold-500/30 max-w-sm">
                        <p className="text-[10px] font-bold text-gold-400">
                          {streamConfig.bible.reference}
                        </p>
                        <p className="text-[11px] text-zinc-200 line-clamp-2">
                          {streamConfig.bible.text}
                        </p>
                      </div>
                    )}
                    {streamConfig.ndiOverlay?.visible && (
                      <div className="p-2.5 rounded-xl bg-blue-950/80 backdrop-blur-md border border-blue-500/50 max-w-sm">
                        <span className="text-[10px] font-bold text-blue-300 uppercase tracking-wider block">
                          NDI Bible Show Overlay ({streamConfig.ndiOverlay.displayMode})
                        </span>
                        <p className="text-[11px] text-zinc-200 line-clamp-2">
                          Live Scripture Keyed from Bible Show App
                        </p>
                      </div>
                    )}
                    {!streamConfig.projectionSlide?.visible && !streamConfig.bible?.visible && !streamConfig.ndiOverlay?.visible && (
                      <div className="text-zinc-500 text-xs font-medium">
                        Live Video Feed & Audio
                      </div>
                    )}
                  </div>

                  <div className="text-[10px] text-zinc-500 text-right">
                    1080p60 &bull; 4500 Kbps
                  </div>
                </>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={onToggleBlackoutStream}
                className={`flex-1 py-2 rounded-xl text-xs font-bold border transition ${
                  streamConfig.blackout
                    ? "bg-red-600 text-white border-red-500"
                    : "bg-obsidian-850 text-zinc-300 border-obsidian-700 hover:border-red-500/50"
                }`}
              >
                {streamConfig.blackout ? "Resume Stream Video" : "Blackout Stream"}
              </button>
            </div>
          </div>

          {/* Screen 2: Projector Output */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-gold-400" />
                <span className="text-xs font-black uppercase tracking-wider text-gold-400">
                  2. SANCTUARY PROJECTOR (Second Screen / LED)
                </span>
              </div>
              <span className={`text-[10px] px-2 py-0.5 rounded font-bold border ${
                isProjectorFrozen
                  ? "bg-amber-950/80 text-amber-300 border-amber-500/40"
                  : "bg-gold-500/20 text-gold-300 border-gold-500/30"
              }`}>
                {isProjectorFrozen ? "FROZEN" : "LIVE TO AUDIENCE"}
              </span>
            </div>

            <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-gradient-to-br from-obsidian-950 via-stone-950 to-black border-2 border-gold-500/70 p-4 flex flex-col justify-between shadow-xl">
              {projectorConfig.blackout ? (
                <div className="m-auto text-center text-zinc-600 font-mono text-xs">
                  [ PROJECTOR BLACKOUT ACTIVE ]
                </div>
              ) : (
                <>
                  <div className="flex justify-between items-center text-[10px] text-zinc-400">
                    <span className="bg-obsidian-900/80 px-2 py-0.5 rounded font-mono text-gold-400">
                      Theme: {projectorConfig.projectionSlide?.background || "Gold Stage"}
                    </span>
                    <span className="bg-obsidian-900/80 px-2 py-0.5 rounded font-mono text-zinc-300">
                      Hall Screen
                    </span>
                  </div>

                  {/* Lyrics / Verse Slide */}
                  <div className="m-auto text-center px-4">
                    {projectorConfig.projectionSlide?.visible ? (
                      <div className="space-y-1">
                        <span className="text-[9px] uppercase tracking-widest text-gold-400 font-black">
                          {projectorConfig.projectionSlide.sectionLabel}
                        </span>
                        <p className="text-sm font-bold text-zinc-100 whitespace-pre-line leading-relaxed">
                          {projectorConfig.projectionSlide.text}
                        </p>
                      </div>
                    ) : projectorConfig.bible?.visible ? (
                      <div className="space-y-1">
                        <span className="text-[10px] font-black uppercase tracking-widest text-gold-400">
                          {projectorConfig.bible.reference}
                        </span>
                        <p className="text-xs font-serif italic text-zinc-100 whitespace-pre-line leading-relaxed">
                          &ldquo;{projectorConfig.bible.text}&rdquo;
                        </p>
                      </div>
                    ) : projectorConfig.ndiOverlay?.visible ? (
                      <div className="space-y-1 rounded-xl bg-blue-950/60 p-3 border border-blue-500/40">
                        <span className="text-[10px] font-black uppercase tracking-widest text-blue-300">
                          NDI BIBLE SHOW FEED &bull; FULL PROJECTOR
                        </span>
                        <p className="text-xs font-serif italic text-zinc-100 whitespace-pre-line leading-relaxed">
                          Styling, fonts & scriptures rendered by Bible Show App on LAN
                        </p>
                      </div>
                    ) : projectorConfig.logoScreen?.visible ? (
                      <div className="space-y-1">
                        <h3 className="text-base font-black text-gold-400 tracking-wider">
                          {projectorConfig.logoScreen.title}
                        </h3>
                        <p className="text-xs text-zinc-400">
                          {projectorConfig.logoScreen.subtitle}
                        </p>
                      </div>
                    ) : (
                      <div className="text-zinc-500 text-xs">
                        Clean Camera / Screen Feed
                      </div>
                    )}
                  </div>

                  <div className="flex justify-between text-[10px] text-zinc-500">
                    <span>1920x1080 Full HD</span>
                    <span>Direct HDMI / DisplayPort</span>
                  </div>
                </>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={onToggleFreeze}
                className={`flex-1 py-2 rounded-xl text-xs font-bold border transition ${
                  isProjectorFrozen
                    ? "bg-amber-600 text-white border-amber-500"
                    : "bg-obsidian-850 text-zinc-300 border-obsidian-700 hover:border-amber-500/50"
                }`}
              >
                {isProjectorFrozen ? "Unfreeze Projector" : "Freeze Projector (Prep Next)"}
              </button>

              <button
                onClick={onToggleBlackoutProjector}
                className={`flex-1 py-2 rounded-xl text-xs font-bold border transition ${
                  projectorConfig.blackout
                    ? "bg-red-600 text-white border-red-500"
                    : "bg-obsidian-850 text-zinc-300 border-obsidian-700 hover:border-red-500/50"
                }`}
              >
                {projectorConfig.blackout ? "Resume Projector" : "Blackout Projector"}
              </button>
            </div>
          </div>
        </div>

        {/* Footer info */}
        <div className="px-6 py-3 border-t border-obsidian-800 bg-obsidian-950 flex flex-wrap items-center justify-between text-xs text-zinc-400">
          <div className="flex items-center gap-2">
            <CheckCircle className="h-4 w-4 text-emerald-400" />
            <span>Both screens are synchronized and controlled independently from JUKWAA LIVE.</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-obsidian-800 hover:bg-obsidian-700 text-zinc-200 font-bold transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
