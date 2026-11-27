import React from "react";
import { LayoutGrid, Maximize2, MessageSquareText } from "lucide-react";
import { OutputConfig, OutputLayout, SourceType } from "../types/broadcast";

interface OutputControlsProps {
  title: string;
  accentColor?: "emerald" | "red" | "gold";
  config: OutputConfig;
  onChange: (next: OutputConfig) => void;
  hasExternalCall?: boolean;
  actionButton?: React.ReactNode;
}

export const OutputControls: React.FC<OutputControlsProps> = ({
  title,
  accentColor = "gold",
  config,
  onChange,
  hasExternalCall = false,
  actionButton,
}) => {
  const setLayout = (layout: OutputLayout) => onChange({ ...config, layout });
  const setPrimary = (primarySource: SourceType) => onChange({ ...config, primarySource });
  const setSecondary = (secondarySource: SourceType) => onChange({ ...config, secondarySource });

  const badgeClass =
    accentColor === "emerald"
      ? "text-emerald-400"
      : accentColor === "red"
      ? "text-red-400"
      : "text-gold-400";

  return (
    <div className="flex flex-col gap-2 rounded-xl border border-obsidian-700 bg-obsidian-900/95 p-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className={`text-[10px] font-bold uppercase tracking-widest ${badgeClass}`}>
          {title}
        </span>

        <div className="flex items-center gap-1.5">
          {hasExternalCall && (
            <>
              <button
                type="button"
                onClick={() => setLayout("fullscreen")}
                className={`flex items-center gap-1 rounded-md border px-2 py-1 text-[10px] font-semibold transition ${
                  config.layout === "fullscreen"
                    ? "border-gold-500 bg-gold-500/15 text-gold-300"
                    : "border-obsidian-700 bg-obsidian-800 text-zinc-400 hover:text-zinc-200"
                }`}
              >
                <Maximize2 className="h-3 w-3" />
                Full
              </button>
              <button
                type="button"
                onClick={() => setLayout("split-pip")}
                className={`flex items-center gap-1 rounded-md border px-2 py-1 text-[10px] font-semibold transition ${
                  config.layout === "split-pip"
                    ? "border-gold-500 bg-gold-500/15 text-gold-300"
                    : "border-obsidian-700 bg-obsidian-800 text-zinc-400 hover:text-zinc-200"
                }`}
              >
                <LayoutGrid className="h-3 w-3" />
                PiP
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => onChange({ ...config, showCaptions: !config.showCaptions })}
            className={`flex items-center gap-1 rounded-md border px-2 py-1 text-[10px] font-semibold transition ${
              config.showCaptions
                ? "border-gold-500 bg-gold-500 text-obsidian-950"
                : "border-obsidian-700 bg-obsidian-800 text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <MessageSquareText className="h-3 w-3" />
            Caption
          </button>

          {actionButton}
        </div>
      </div>

      {/* Source selector */}
      <div className={`grid gap-2 ${hasExternalCall ? "grid-cols-2" : "grid-cols-1"}`}>
        <select
          value={config.primarySource}
          onChange={(e) => setPrimary(e.target.value as SourceType)}
          className="w-full rounded-md border border-obsidian-700 bg-obsidian-800 px-2 py-1.5 text-xs font-medium text-zinc-200 outline-none focus:border-gold-500"
        >
          <option value="webcam">1: Camera / Wireless</option>
          <option value="screen">2: Screen / External App</option>
          <option value="video">3: Local Video File</option>
          <option value="image">4: Image / Slide</option>
          <option value="ndi">5: NDI Network Feed</option>
          <option value="bible-app">6: External BibleShow App</option>
          <option value="none">7: Black / Standby</option>
        </select>

        {hasExternalCall && (
          <select
            value={config.secondarySource}
            onChange={(e) => setSecondary(e.target.value as SourceType)}
            disabled={config.layout !== "split-pip"}
            className="w-full rounded-md border border-obsidian-700 bg-obsidian-800 px-2 py-1.5 text-xs font-medium text-zinc-200 outline-none focus:border-gold-500 disabled:opacity-40"
          >
            <option value="none">PiP: None</option>
            <option value="webcam">PiP: Camera</option>
            <option value="screen">PiP: Screen</option>
          </select>
        )}
      </div>

      {config.showCaptions && (
        <div className="grid grid-cols-3 gap-1.5">
          <input
            type="text"
            value={config.captionTitle}
            onChange={(e) => onChange({ ...config, captionTitle: e.target.value })}
            placeholder="Title..."
            className="col-span-1 rounded-md border border-obsidian-700 bg-obsidian-950 px-2 py-1 text-[11px] text-zinc-200 outline-none focus:border-gold-500"
          />
          <input
            type="text"
            value={config.captionText}
            onChange={(e) => onChange({ ...config, captionText: e.target.value })}
            placeholder="Lower-third caption text..."
            className="col-span-2 rounded-md border border-obsidian-700 bg-obsidian-950 px-2 py-1 text-[11px] text-zinc-200 outline-none focus:border-gold-500"
          />
        </div>
      )}
    </div>
  );
};
