import React from "react";
import { BookOpen, Moon, Sparkles } from "lucide-react";
import {
  BibleDisplayMode,
  CameraMode,
  OutputConfig,
  ProjectionSlideTheme,
  SourceType,
} from "../types/broadcast";
import { LowerThirdItem, LowerThirdOverlay } from "./LowerThirdPanel";
import { VideoFeed } from "./VideoFeed";

const PROJECTION_BG_CLASSES: Record<ProjectionSlideTheme, string> = {
  transparent: "bg-black/65 backdrop-blur-sm",
  "obsidian-gold": "bg-gradient-to-br from-amber-950 via-obsidian-950 to-black",
  "royal-blue": "bg-gradient-to-br from-blue-950 via-slate-950 to-black",
  "worship-purple": "bg-gradient-to-br from-purple-950 via-indigo-950 to-black",
  "sunset-amber": "bg-gradient-to-br from-orange-950 via-stone-950 to-black",
  "solid-black": "bg-black",
};

interface StageCanvasProps {
  config: OutputConfig;
  webcamStream: MediaStream | null;
  screenStream: MediaStream | null;
  bibleAppStream?: MediaStream | null;
  cleanOutput?: boolean;
  outputLabel?: string;
  cameraMode?: CameraMode;
  wirelessUrl?: string;
  ndiUrl?: string;
  videoFileUrl?: string;
  imageFileUrl?: string;
  bibleAppUrl?: string;
  internalAudioEnabled?: boolean;
  lowerThirds?: LowerThirdItem[];
}

function getStreamForSource(
  source: SourceType,
  webcamStream: MediaStream | null,
  screenStream: MediaStream | null,
  bibleAppStream: MediaStream | null
): MediaStream | null {
  if (source === "webcam") return webcamStream;
  if (source === "screen") return screenStream;
  if (source === "bible-app") return bibleAppStream;
  return null;
}

export const StageCanvas: React.FC<StageCanvasProps> = ({
  config,
  webcamStream,
  screenStream,
  bibleAppStream = null,
  cleanOutput = false,
  outputLabel,
  cameraMode = "wired",
  wirelessUrl = "",
  ndiUrl = "",
  videoFileUrl = "",
  imageFileUrl = "",
  bibleAppUrl = "",
  internalAudioEnabled = true,
  lowerThirds = [],
}) => {
  const primaryStream = getStreamForSource(
    config.primarySource,
    webcamStream,
    screenStream,
    bibleAppStream
  );
  const secondaryStream = getStreamForSource(
    config.secondarySource,
    webcamStream,
    screenStream,
    bibleAppStream
  );

  const isSplitPip = config.layout === "split-pip";
  const isSideBySide = config.layout === "side-by-side";
  const theme = config.theme || "gold";

  const bibleMode: BibleDisplayMode =
    config.bible?.displayMode || config.bibleDisplayMode || "lower-third";
  const bibleAppOverlay = config.bibleAppOverlay;
  const effectiveBibleAppUrl = config.bibleAppUrl || bibleAppUrl;

  const captionThemeClass =
    theme === "blue"
      ? "border-blue-500/50 bg-gradient-to-r from-slate-950/95 via-blue-950/90 to-slate-950/95"
      : theme === "clean"
      ? "border-white/20 bg-black/85"
      : "border-gold-500/40 bg-gradient-to-r from-obsidian-950/95 via-obsidian-900/95 to-obsidian-950/95";

  const accentBarClass =
    theme === "blue" ? "bg-blue-400" : theme === "clean" ? "bg-white" : "bg-gold-500";
  const accentTextClass =
    theme === "blue" ? "text-blue-300" : theme === "clean" ? "text-zinc-300" : "text-gold-400";

  const isPrimaryHalfBibleApp =
    config.primarySource === "bible-app" && bibleMode === "half-screen";
  const isPrimaryLowerBibleApp =
    config.primarySource === "bible-app" && bibleMode === "lower-third";

  const effectiveCameraMode = config.cameraMode || (config.wirelessUrl ? "wireless" : cameraMode);
  const effectiveWirelessUrl = config.wirelessUrl || wirelessUrl;

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-obsidian-950">
      {/* Primary / Side-by-Side Video Layer */}
      <div
        className={`h-full w-full transition-all duration-300 ${
          config.showCaptions ? "pb-14" : ""
        } ${isSideBySide ? "grid grid-cols-2 gap-1 bg-black p-1" : ""}`}
      >
        <div
          className={`overflow-hidden rounded-sm ${
            isPrimaryHalfBibleApp
              ? "mt-auto h-1/2 w-full border-t-2 border-gold-500/70"
              : isPrimaryLowerBibleApp
              ? "absolute inset-x-4 bottom-3 h-[28%] rounded-xl border-2 border-gold-500/70 shadow-2xl"
              : "h-full w-full"
          }`}
        >
          <VideoFeed
            stream={primaryStream}
            sourceType={config.primarySource}
            mirror={config.primarySource === "webcam" && effectiveCameraMode === "wired"}
            cameraMode={effectiveCameraMode}
            cameraConfig={config.cameraConfig}
            callInfo={config.callInfo}
            wirelessUrl={effectiveWirelessUrl}
            ndiUrl={ndiUrl}
            videoFileUrl={videoFileUrl}
            imageFileUrl={imageFileUrl}
            bibleAppUrl={effectiveBibleAppUrl}
            internalAudioEnabled={internalAudioEnabled}
            objectFit={config.primarySource === "bible-app" ? "contain" : "cover"}
          />
        </div>
        {isSideBySide && (
          <div className="h-full w-full overflow-hidden rounded-sm">
            <VideoFeed
              stream={secondaryStream}
              sourceType={config.secondarySource === "none" ? "call" : config.secondarySource}
              mirror={config.secondarySource === "webcam" && effectiveCameraMode === "wired"}
              cameraMode={effectiveCameraMode}
              cameraConfig={config.cameraConfig}
              callInfo={config.callInfo}
              wirelessUrl={effectiveWirelessUrl}
              ndiUrl={ndiUrl}
              videoFileUrl={videoFileUrl}
              imageFileUrl={imageFileUrl}
              bibleAppUrl={effectiveBibleAppUrl}
              internalAudioEnabled={internalAudioEnabled}
            />
          </div>
        )}
      </div>

      {/* PiP Overlay (Only active when an outside call is connected) */}
      {isSplitPip && config.secondarySource !== "none" && (
        <div
          className={`absolute right-4 overflow-hidden rounded-lg border-2 border-gold-500/80 bg-obsidian-900 shadow-2xl transition-all duration-300 ${
            config.showCaptions ? "bottom-16" : "bottom-4"
          } aspect-video w-[26%]`}
        >
          <VideoFeed
            stream={secondaryStream}
            sourceType={config.secondarySource}
            label={config.secondarySource === "screen" ? "Screen PiP" : config.callInfo?.callerName || "Guest PiP"}
            mirror={config.secondarySource === "webcam" && effectiveCameraMode === "wired"}
            cameraMode={effectiveCameraMode}
            cameraConfig={config.cameraConfig}
            callInfo={config.callInfo}
            wirelessUrl={effectiveWirelessUrl}
            ndiUrl={ndiUrl}
            videoFileUrl={videoFileUrl}
            imageFileUrl={imageFileUrl}
            bibleAppUrl={effectiveBibleAppUrl}
          />
        </div>
      )}

      {/* External BibleShow App Overlay (Full Screen | Half Screen | Lower Third) */}
      {bibleAppOverlay?.visible && (
        <div
          className={
            bibleAppOverlay.displayMode === "fullscreen"
              ? "absolute inset-0 z-20 overflow-hidden bg-black"
              : bibleAppOverlay.displayMode === "half-screen"
              ? "absolute inset-x-0 bottom-0 z-20 h-1/2 overflow-hidden border-t-2 border-gold-500/75 bg-black shadow-2xl"
              : `absolute inset-x-4 z-20 h-[28%] overflow-hidden rounded-xl border-2 border-gold-500/75 bg-black/95 shadow-2xl ${
                  config.showCaptions ? "bottom-16" : "bottom-3"
                }`
          }
        >
          <VideoFeed
            stream={bibleAppStream}
            sourceType="bible-app"
            bibleAppUrl={effectiveBibleAppUrl}
            objectFit="contain"
          />
          {!cleanOutput && (
            <span className="pointer-events-none absolute right-2 top-1.5 rounded bg-black/75 px-1.5 py-0.5 text-[9px] font-bold uppercase text-gold-300">
              BibleShow • {bibleAppOverlay.displayMode}
            </span>
          )}
        </div>
      )}

      {/* NDI Bible Show App Network Overlay */}
      {config.ndiOverlay?.visible && (
        <div
          className={
            config.ndiOverlay.displayMode === "fullscreen"
              ? "absolute inset-0 z-20 overflow-hidden bg-black"
              : config.ndiOverlay.displayMode === "half-screen"
              ? "absolute inset-x-0 bottom-0 z-20 h-1/2 overflow-hidden border-t-2 border-gold-500/75 bg-black/95 shadow-2xl"
              : `absolute inset-x-4 z-20 h-[30%] overflow-hidden rounded-xl border-2 border-gold-500/80 bg-black/90 backdrop-blur-md shadow-2xl ${
                  config.showCaptions ? "bottom-16" : "bottom-3"
                }`
          }
        >
          <VideoFeed
            stream={null}
            sourceType="ndi"
            ndiUrl={config.ndiOverlay.ndiUrl}
            objectFit="contain"
            isLowerThird={config.ndiOverlay.displayMode === "lower-third"}
          />
          {!cleanOutput && (
            <span className="pointer-events-none absolute right-2 top-1.5 rounded bg-blue-600/90 px-2 py-0.5 text-[9px] font-black uppercase text-white shadow">
              NDI Bible • {config.ndiOverlay.displayMode}
            </span>
          )}
        </div>
      )}

      {/* Built-in / AI Bible Scripture Overlay (Full Screen | Half Screen | Lower Third) */}
      {config.bible?.visible && bibleMode === "fullscreen" && (
        <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center bg-gradient-to-br from-obsidian-950 via-slate-950 to-obsidian-950 px-8 py-6 text-center">
          <div className="mb-3 flex items-center gap-2 rounded-full border border-gold-500/40 bg-gold-500/10 px-4 py-1 text-xs font-black uppercase tracking-widest text-gold-300">
            <BookOpen className="h-3.5 w-3.5" />
            <span>{config.bible.reference}</span>
            <span className="text-zinc-400">• {config.bible.version}</span>
          </div>
          <p className="max-w-3xl font-serif text-lg font-semibold leading-relaxed text-white sm:text-2xl">
            “{config.bible.text}”
          </p>
        </div>
      )}

      {config.bible?.visible && bibleMode === "half-screen" && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex h-1/2 flex-col items-center justify-center border-t-2 border-gold-500/70 bg-gradient-to-t from-black via-obsidian-950/95 to-black/90 px-6 py-4 text-center backdrop-blur-md">
          <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-black uppercase tracking-widest text-gold-400">
            <BookOpen className="h-3.5 w-3.5" />
            <span>{config.bible.reference}</span>
            <span className="text-zinc-400">• {config.bible.version}</span>
          </div>
          <p className="max-w-2xl font-serif text-sm font-semibold leading-snug text-white sm:text-lg">
            “{config.bible.text}”
          </p>
        </div>
      )}

      {config.bible?.visible && bibleMode === "lower-third" && (
        <div
          className={`pointer-events-none absolute inset-x-4 z-20 flex flex-col items-center ${
            config.showCaptions ? "bottom-16" : "bottom-3"
          }`}
        >
          <div className="w-full max-w-2xl rounded-xl border border-gold-500/55 bg-black/90 px-5 py-2.5 text-center shadow-2xl backdrop-blur-md">
            <div className="mb-0.5 flex items-center justify-center gap-1.5 text-[11px] font-black uppercase tracking-widest text-gold-400">
              <BookOpen className="h-3.5 w-3.5" />
              <span>{config.bible.reference}</span>
              <span className="text-zinc-500">• {config.bible.version}</span>
            </div>
            <p className="text-xs font-semibold leading-snug text-white sm:text-sm">
              “{config.bible.text}”
            </p>
          </div>
        </div>
      )}

      {/* VideoPsalm Worship Lyrics / Announcement Slide */}
      {config.projectionSlide?.visible && (() => {
        const ps = config.projectionSlide!;
        const bgCls = PROJECTION_BG_CLASSES[ps.background] || PROJECTION_BG_CLASSES["obsidian-gold"];
        const textCls =
          ps.fontSize === "xl"
            ? "text-lg sm:text-2xl"
            : ps.fontSize === "md"
            ? "text-xs sm:text-base"
            : "text-base sm:text-xl";

        const containerCls =
          ps.displayMode === "fullscreen"
            ? `pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center px-8 py-6 text-center ${bgCls}`
            : ps.displayMode === "half-screen"
            ? `pointer-events-none absolute inset-x-0 bottom-0 z-20 flex h-1/2 flex-col items-center justify-center border-t-2 border-gold-500/70 px-6 py-4 text-center ${bgCls}`
            : `pointer-events-none absolute inset-x-4 z-20 flex flex-col items-center ${
                config.showCaptions ? "bottom-16" : "bottom-3"
              }`;

        if (ps.displayMode === "lower-third") {
          return (
            <div className={containerCls}>
              <div className={`w-full max-w-2xl rounded-xl border border-gold-500/55 px-5 py-2.5 text-center shadow-2xl ${bgCls}`}>
                {!ps.clearTextOnly && (
                  <>
                    {(ps.title || ps.sectionLabel) && (
                      <p className="mb-0.5 text-[10px] font-black uppercase tracking-widest text-gold-400">
                        {ps.title}
                        {ps.sectionLabel ? ` • ${ps.sectionLabel}` : ""}
                      </p>
                    )}
                    <p className="whitespace-pre-line text-xs font-semibold leading-snug text-white sm:text-sm">
                      {ps.text}
                    </p>
                  </>
                )}
              </div>
            </div>
          );
        }

        return (
          <div className={containerCls}>
            {!ps.clearTextOnly && (
              <>
                {(ps.title || ps.sectionLabel) && (
                  <p className="mb-2 rounded-full border border-gold-500/35 bg-black/40 px-3 py-0.5 text-[10px] font-black uppercase tracking-widest text-gold-300">
                    {ps.title}
                    {ps.sectionLabel ? ` • ${ps.sectionLabel}` : ""}
                  </p>
                )}
                <p className={`max-w-3xl whitespace-pre-line font-semibold leading-relaxed text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)] ${textCls}`}>
                  {ps.text}
                </p>
              </>
            )}
          </div>
        );
      })()}

      {/* Custom Lower Thirds (vMix Titles / News / Tickers) */}
      <LowerThirdOverlay items={lowerThirds} />

      {/* VideoPsalm Church Logo / Welcome Standby Screen */}
      {config.logoScreen?.visible && (
        <div className="pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-center bg-gradient-to-br from-obsidian-950 via-slate-950 to-black px-8 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-gold-500/50 bg-gold-500/15 text-gold-400 shadow-lg">
            <Sparkles className="h-6 w-6" />
          </div>
          <h2 className="gold-gradient-text text-xl font-black uppercase tracking-widest sm:text-3xl">
            {config.logoScreen.title || "WELCOME TO CHURCH"}
          </h2>
          {config.logoScreen.subtitle && (
            <p className="mt-2 max-w-xl text-xs font-medium tracking-wide text-zinc-300 sm:text-sm">
              {config.logoScreen.subtitle}
            </p>
          )}
        </div>
      )}

      {/* VideoPsalm Urgent Alert Banner (Nursery / Car / Notice) */}
      {config.alertBanner?.visible && config.alertBanner.text && (
        <div className="pointer-events-none absolute inset-x-0 top-0 z-40 flex items-center justify-center bg-amber-500 px-4 py-1.5 text-center shadow-lg">
          <span className="text-xs font-black uppercase tracking-wider text-black">
            {config.alertBanner.text}
          </span>
        </div>
      )}

      {/* VideoPsalm Instant Blackout Screen */}
      {config.blackout && (
        <div className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center bg-black">
          {!cleanOutput && (
            <div className="flex items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-950 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-zinc-500">
              <Moon className="h-3 w-3" /> Black Screen Active
            </div>
          )}
        </div>
      )}

      {/* Custom Watermark / Station Bug */}
      {config.watermark && (
        <div className="pointer-events-none absolute right-3 top-3 z-30 rounded bg-black/55 px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-white/80 backdrop-blur-sm">
          {config.watermark}
        </div>
      )}

      {/* Lower-Third / Captions Bar */}
      {config.showCaptions && (
        <div
          className={`absolute inset-x-0 bottom-0 z-30 flex h-14 items-center justify-between border-t px-4 backdrop-blur-md ${captionThemeClass}`}
        >
          <div className="flex items-center gap-2.5 overflow-hidden">
            <span className={`h-7 w-1 shrink-0 rounded-full ${accentBarClass}`} />
            <div className="min-w-0">
              <p className={`truncate text-[10px] font-bold uppercase tracking-widest ${accentTextClass}`}>
                {config.captionTitle || "JUKWAA LIVE"}
              </p>
              <p className="truncate text-xs font-medium text-zinc-100">
                {config.captionText || "Every Stage. One App. Live to the World."}
              </p>
            </div>
          </div>
          <span className="ml-3 shrink-0 rounded border border-white/15 bg-white/10 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-zinc-200">
            LIVE
          </span>
        </div>
      )}

      {/* Preview Tally Badge (Hidden in cleanOutput / Projector Window) */}
      {!cleanOutput && outputLabel && (
        <div className="pointer-events-none absolute left-3 top-3 z-30 flex items-center gap-2 rounded-md border border-white/10 bg-black/70 px-2.5 py-1 backdrop-blur-sm">
          <span className="h-2 w-2 rounded-full bg-gold-400" />
          <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-200">
            {outputLabel}
          </span>
        </div>
      )}
    </div>
  );
};
