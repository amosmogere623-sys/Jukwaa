import React from "react";
import {
  BookOpen,
  Disc,
  Film,
  ImageIcon,
  Layers,
  Monitor,
  PhoneCall,
  Plus,
  Radio,
  RotateCcw,
  Square,
  Trash2,
  Video,
  X,
} from "lucide-react";
import { AddedInput, OutputConfig, SourceType } from "../types/broadcast";
import { VideoFeed } from "./VideoFeed";

interface InputDockProps {
  inputs: AddedInput[];
  webcamStream: MediaStream | null;
  screenStream: MediaStream | null;
  bibleAppStream: MediaStream | null;
  previewConfig: OutputConfig;
  streamConfig: OutputConfig;
  projectorConfig: OutputConfig;
  isRecording: boolean;
  recordingSeconds: number;
  onAddClick: () => void;
  onRemoveInput: (id: string) => void;
  onResetAll: () => void;
  onSendToPrepare: (input: AddedInput) => void;
  onStartRecording: () => void;
  onStopRecording: () => void;
  audioLevel: number;
}

const KIND_ICONS: Record<string, React.ElementType> = {
  camera: Video,
  screen: Monitor,
  ndi: Radio,
  video: Film,
  image: ImageIcon,
  bible: BookOpen,
  standby: Square,
  call: PhoneCall,
};

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60).toString().padStart(2, "0");
  const s = (sec % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

export const InputDock: React.FC<InputDockProps> = ({
  inputs,
  webcamStream,
  screenStream,
  bibleAppStream,
  previewConfig,
  streamConfig,
  projectorConfig,
  isRecording,
  recordingSeconds,
  onAddClick,
  onRemoveInput,
  onResetAll,
  onSendToPrepare,
  onStartRecording,
  onStopRecording,
  audioLevel,
}) => {
  const isInPrepare = (src: SourceType, id: string) =>
    previewConfig.primarySource === src && (src !== "none" || previewConfig.captionTitle === id);
  const isInStream = (src: SourceType) => streamConfig.primarySource === src;
  const isInProjector = (src: SourceType) => projectorConfig.primarySource === src;

  return (
    <div className="rounded-xl border border-obsidian-700 bg-obsidian-900/95">
      {/* Dock Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-obsidian-700/80 px-3 py-2">
        <div className="flex items-center gap-2">
          <Layers className="h-3.5 w-3.5 text-gold-400" />
          <span className="text-xs font-black uppercase tracking-wider text-zinc-200">
            Inputs
          </span>
          <span className="rounded-full bg-obsidian-800 px-2 py-0.5 text-[10px] font-bold text-zinc-400">
            {inputs.length}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Always-visible master audio VU */}
          <div className="hidden items-center gap-2 sm:flex">
            <span className="text-[10px] text-zinc-500">MASTER</span>
            <div className="h-2 w-20 overflow-hidden rounded-full bg-obsidian-950">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-gold-400 to-red-500 transition-all duration-75"
                style={{ width: `${audioLevel}%` }}
              />
            </div>
            <span className="font-mono text-[10px] text-zinc-400">{audioLevel}%</span>
          </div>

          {/* Offline Record badge */}
          <button
            type="button"
            onClick={() => (isRecording ? onStopRecording() : onStartRecording())}
            className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ${
              isRecording
                ? "border-red-500 bg-red-600/25 text-red-300 live-pulse"
                : "border-obsidian-700 bg-obsidian-800 text-zinc-300 hover:border-red-500/50 hover:text-red-300"
            }`}
            title="Record locally to internal storage"
          >
            {isRecording ? (
              <Square className="h-3 w-3 fill-current" />
            ) : (
              <Disc className="h-3 w-3 text-red-400" />
            )}
            {isRecording ? `REC ${formatDuration(recordingSeconds)}` : "Rec Offline"}
          </button>

          {/* Reset / Clear All Inputs Button */}
          {inputs.length > 0 && (
            <button
              type="button"
              onClick={onResetAll}
              className="flex items-center gap-1 rounded-lg border border-red-500/40 bg-red-950/30 px-2.5 py-1.5 text-xs font-bold text-red-300 transition hover:bg-red-600/25 hover:text-white active:scale-95"
              title="Remove all inputs and reset screens to standby"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Inputs
            </button>
          )}

          {/* Add Input Button */}
          <button
            type="button"
            onClick={onAddClick}
            className="flex items-center gap-1.5 rounded-lg bg-gold-500 px-3 py-1.5 text-xs font-black uppercase tracking-wider text-obsidian-950 shadow-md transition hover:bg-gold-400 active:scale-95"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Input
          </button>
        </div>
      </div>

      {/* Input Grid — appears only after adding */}
      <div className="p-3">
        {inputs.length === 0 ? (
          /* Empty state — big inviting "Add" prompt */
          <button
            type="button"
            onClick={onAddClick}
            className="flex h-28 w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-obsidian-700 text-zinc-500 transition hover:border-gold-500/50 hover:text-gold-400"
          >
            <Plus className="h-7 w-7" />
            <span className="text-xs font-bold uppercase tracking-wider">
              Click to add your first Input (Camera, Screen, NDI, Video, Image, Bible…)
            </span>
          </button>
        ) : (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8">
            {inputs.map((input) => {
              const Icon = KIND_ICONS[input.kind] || Video;
              const src = input.sourceType;
              const inPvw = isInPrepare(src, input.id);
              const inStrm = isInStream(src);
              const inProj = isInProjector(src);

              const tally = inStrm || inProj
                ? "border-red-500/80"
                : inPvw
                ? "border-emerald-500/80"
                : "border-obsidian-700";

              let stream: MediaStream | null = null;
              if (src === "webcam") stream = webcamStream;
              if (src === "screen") stream = screenStream;
              if (src === "bible-app") stream = bibleAppStream;

              return (
                <div
                  key={input.id}
                  className={`group relative flex flex-col rounded-xl border-2 bg-obsidian-950 transition ${tally}`}
                >
                  {/* Visible Remove Button (Top-Right) */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemoveInput(input.id);
                    }}
                    className="absolute right-1.5 top-1.5 z-20 flex h-5 w-5 items-center justify-center rounded-full border border-red-500/60 bg-black/80 text-red-300 shadow transition hover:bg-red-600 hover:text-white"
                    title={`Remove "${input.label}"`}
                  >
                    <X className="h-3 w-3" />
                  </button>

                  {/* Thumbnail */}
                  <button
                    type="button"
                    onClick={() => onSendToPrepare(input)}
                    className="relative aspect-video w-full overflow-hidden rounded-t-lg"
                    title={`Load "${input.label}" into Prepare`}
                  >
                    {src === "none" ||
                    (src === "webcam" && !stream && !input.wirelessUrl && !input.ndiUrl) ? (
                      <div className="flex h-full w-full flex-col items-center justify-center bg-black">
                        <Icon className={`h-5 w-5 ${input.kind === "bible" ? "text-gold-400" : "text-zinc-500"}`} />
                        {input.kind === "bible" && input.bible && (
                          <p className="mt-1 max-w-[90%] truncate px-1 text-center text-[9px] font-bold text-gold-300">
                            {input.bible.reference}
                          </p>
                        )}
                      </div>
                    ) : (
                      <VideoFeed
                        stream={stream}
                        sourceType={src}
                        mirror={src === "webcam" && input.cameraMode === "wired"}
                        cameraMode={input.cameraMode}
                        cameraConfig={input.cameraConfig}
                        callInfo={input.callInfo}
                        wirelessUrl={input.wirelessUrl}
                        ndiUrl={input.ndiUrl}
                        videoFileUrl={input.fileUrl}
                        imageFileUrl={input.fileUrl}
                        bibleAppUrl={input.bibleAppUrl}
                      />
                    )}

                    {/* Hover overlay */}
                    <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/75 via-transparent to-transparent p-1.5 opacity-0 transition group-hover:opacity-100">
                      <span className="text-[9px] font-bold uppercase text-emerald-300">
                        Load to Prepare
                      </span>
                    </div>
                  </button>

                  {/* Input Label + Tally + Remove */}
                  <div className="flex items-center justify-between gap-1 px-1.5 pb-1.5 pt-1">
                    <div className="flex items-center gap-1 overflow-hidden">
                      <Icon className="h-3 w-3 shrink-0 text-gold-400/80" />
                      <span className="truncate text-[10px] font-bold text-zinc-200">
                        {input.label}
                      </span>
                    </div>
                    <div className="flex shrink-0 items-center gap-0.5">
                      {inPvw && (
                        <span className="rounded bg-emerald-500/20 px-1 py-0.5 text-[8px] font-black text-emerald-300">
                          P
                        </span>
                      )}
                      {inStrm && (
                        <span className="rounded bg-red-500/20 px-1 py-0.5 text-[8px] font-black text-red-300">
                          S
                        </span>
                      )}
                      {inProj && (
                        <span className="rounded bg-gold-500/20 px-1 py-0.5 text-[8px] font-black text-gold-300">
                          J
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => onRemoveInput(input.id)}
                        className="ml-0.5 rounded p-0.5 text-zinc-400 hover:bg-red-500/20 hover:text-red-400"
                        title="Remove input"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Always-visible compact + tile at end */}
            <button
              type="button"
              onClick={onAddClick}
              className="flex aspect-video flex-col items-center justify-center rounded-xl border-2 border-dashed border-obsidian-700 text-zinc-600 transition hover:border-gold-500/60 hover:text-gold-400"
              title="Add another input"
            >
              <Plus className="h-5 w-5" />
              <span className="mt-1 text-[9px] font-bold uppercase">Add</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
