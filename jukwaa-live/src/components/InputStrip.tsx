import React from "react";
import {
  ArrowRight,
  BookOpen,
  Film,
  ImageIcon,
  Monitor,
  PhoneCall,
  Plus,
  Radio,
  Square,
  Video,
  X,
} from "lucide-react";
import { AddedInput, OutputConfig, SourceType } from "../types/broadcast";
import { VideoFeed } from "./VideoFeed";

interface InputStripProps {
  inputs: AddedInput[];
  webcamStream: MediaStream | null;
  screenStream: MediaStream | null;
  previewConfig: OutputConfig;
  streamConfig: OutputConfig;
  projectorConfig: OutputConfig;
  onSelectPreview: (input: AddedInput) => void;
  onTakeLive: (input: AddedInput) => void;
  onAddClick: () => void;
  onRemoveInput: (id: string) => void;
}

const KIND_ICONS: Record<string, React.ElementType> = {
  camera: Video,
  screen: Monitor,
  ndi: Radio,
  call: PhoneCall,
  video: Film,
  image: ImageIcon,
  bible: BookOpen,
  standby: Square,
};

export const InputStrip: React.FC<InputStripProps> = ({
  inputs,
  webcamStream,
  screenStream,
  previewConfig,
  streamConfig,
  projectorConfig,
  onSelectPreview,
  onTakeLive,
  onAddClick,
  onRemoveInput,
}) => {
  const isInPreview = (src: SourceType) => previewConfig.primarySource === src;
  const isInProgram = (src: SourceType) => streamConfig.primarySource === src;
  const isInProjector = (src: SourceType) => projectorConfig.primarySource === src;

  return (
    <div className="flex flex-col rounded-xl border border-obsidian-800 bg-obsidian-900/95 overflow-hidden shadow-2xl">
      {/* Bar Header */}
      <div className="flex items-center justify-between border-b border-obsidian-800 bg-obsidian-950 px-4 py-1.5">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-black uppercase tracking-wider text-gold-400">
            INPUTS
          </span>
          <span className="rounded-full bg-obsidian-800 px-2 py-0.2 text-[9px] font-bold text-zinc-400 font-mono">
            {inputs.length} Sources
          </span>
        </div>
        <p className="text-[10px] text-zinc-400">
          Click to Preview &bull; Double-Click or "TAKE" to Go Live
        </p>
      </div>

      {/* Horizontal Strip */}
      <div className="flex items-center gap-2.5 overflow-x-auto p-2.5 min-h-[148px] scrollbar-thin">
        {/* Big + ADD INPUT Button at Start (vMix Style) */}
        <button
          type="button"
          onClick={onAddClick}
          className="flex h-[132px] w-28 shrink-0 flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-gold-500/50 bg-obsidian-950 text-gold-400 shadow-md transition hover:border-gold-400 hover:bg-gold-500/10 active:scale-95"
          title="Add a new Camera, Screen, NDI, Guest Call, or Video input"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gold-500/20">
            <Plus className="h-5 w-5" />
          </div>
          <span className="text-[11px] font-black uppercase tracking-wider">
            + ADD INPUT
          </span>
          <span className="text-[9px] text-zinc-500">vMix Source</span>
        </button>

        {/* Input Cards */}
        {inputs.map((input, idx) => {
          const Icon = KIND_ICONS[input.kind] || Video;
          const src = input.sourceType;
          const inPvw = isInPreview(src);
          const inPrg = isInProgram(src);
          const inPrj = isInProjector(src);

          const tallyClass = inPrg
            ? "border-red-500 shadow-lg shadow-red-500/30"
            : inPvw
            ? "border-emerald-400 shadow-lg shadow-emerald-500/25"
            : "border-obsidian-750 hover:border-zinc-500";

          let stream: MediaStream | null = null;
          if (src === "webcam" && input.cameraMode !== "wireless") stream = webcamStream;
          if (src === "screen") stream = screenStream;

          return (
            <div
              key={input.id}
              onDoubleClick={() => onTakeLive(input)}
              className={`group relative flex h-[132px] w-48 shrink-0 flex-col overflow-hidden rounded-xl border-2 bg-obsidian-950 transition ${tallyClass}`}
            >
              {/* Top Banner: Number badge, Tally badge, Close button */}
              <div className="absolute top-1 inset-x-1.5 z-20 flex items-center justify-between">
                <div className="flex items-center gap-1">
                  <span className="flex h-4 w-4 items-center justify-center rounded bg-black/85 text-[9px] font-mono font-bold text-zinc-300">
                    {idx + 1}
                  </span>
                  {inPrg && (
                    <span className="rounded bg-red-600 px-1 text-[8px] font-black uppercase tracking-wider text-white live-pulse">
                      PROGRAM
                    </span>
                  )}
                  {inPvw && !inPrg && (
                    <span className="rounded bg-emerald-500 px-1 text-[8px] font-black uppercase tracking-wider text-black">
                      PREVIEW
                    </span>
                  )}
                  {inPrj && (
                    <span className="rounded bg-gold-500 px-1 text-[8px] font-black uppercase text-black">
                      PROJECTOR
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemoveInput(input.id);
                  }}
                  className="flex h-4 w-4 items-center justify-center rounded-full bg-black/80 text-zinc-400 hover:bg-red-600 hover:text-white"
                  title="Remove input"
                >
                  <X className="h-2.5 w-2.5" />
                </button>
              </div>

              {/* Thumbnail (Click to Preview, Double-click to Live) */}
              <button
                type="button"
                onClick={() => onSelectPreview(input)}
                className="relative h-[88px] w-full overflow-hidden bg-black text-left"
                title={`Click: Preview "${input.label}" • Double-Click: Take Live`}
              >
                <VideoFeed
                  stream={stream}
                  sourceType={src}
                  cameraMode={input.cameraMode}
                  cameraConfig={input.cameraConfig}
                  callInfo={input.callInfo}
                  wirelessUrl={input.wirelessUrl}
                  ndiUrl={input.ndiUrl}
                  videoFileUrl={input.fileUrl}
                  imageFileUrl={input.fileUrl}
                  bibleAppUrl={input.bibleAppUrl}
                  label={input.label}
                />

                {/* Hover Quick Overlay */}
                <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition group-hover:opacity-100">
                  <span className="rounded bg-emerald-500/90 px-2 py-0.5 text-[9px] font-black uppercase tracking-wider text-black">
                    Preview
                  </span>
                </div>
              </button>

              {/* Bottom Strip: Input Name + Quick TAKE Button */}
              <div className="flex items-center justify-between gap-1 border-t border-obsidian-800 bg-obsidian-900 px-2 py-1">
                <div className="flex items-center gap-1.5 truncate">
                  <Icon className="h-3 w-3 shrink-0 text-gold-400" />
                  <span className="truncate text-[10px] font-bold text-zinc-200">
                    {input.label}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onTakeLive(input);
                  }}
                  className="flex items-center gap-0.5 rounded bg-red-600/90 px-1.5 py-0.5 text-[9px] font-black uppercase text-white hover:bg-red-500 active:scale-95"
                  title="Take live directly to Program"
                >
                  <ArrowRight className="h-2.5 w-2.5" />
                  TAKE
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
