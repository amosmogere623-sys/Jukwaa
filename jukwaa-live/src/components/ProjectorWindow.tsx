import React, { useEffect, useState } from "react";
import { BroadcastState, OutputConfig } from "../types/broadcast";
import { createStreamReceiver, subscribeBroadcastState } from "../utils/projectorBridge";
import { StageCanvas } from "./StageCanvas";
import { Maximize2, Minimize2, Monitor } from "lucide-react";

const INITIAL_STATE: BroadcastState = {
  isLive: false,
  isProjecting: true,
  liveSeconds: 0,
  projector: {
    layout: "fullscreen",
    primarySource: "webcam",
    secondarySource: "none",
    showCaptions: false,
    captionTitle: "JUKWAA LIVE",
    captionText: "Projector Output",
  },
  stream: {
    layout: "split-pip",
    primarySource: "webcam",
    secondarySource: "screen",
    showCaptions: true,
    captionTitle: "LIVE STREAM",
    captionText: "Every Stage. One App. Live to the World.",
  },
};

export const ProjectorWindow: React.FC = () => {
  const [state, setState] = useState<BroadcastState>(INITIAL_STATE);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(false);
  const [streams, setStreams] = useState<{
    webcam: MediaStream | null;
    screen: MediaStream | null;
    bible: MediaStream | null;
  }>({
    webcam: null,
    screen: null,
    bible: null,
  });

  useEffect(() => {
    const unsubState = subscribeBroadcastState(setState);
    const unsubRtc = createStreamReceiver(setStreams);
    return () => {
      unsubState();
      unsubRtc();
    };
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  // Determine effective display config:
  // If projector has no active source and no slides/NDI/blackout,
  // automatically mirror PROGRAM output (state.stream) so projector is NEVER blank!
  const hasDedicatedProjectorContent =
    state.projector.primarySource !== "none" ||
    Boolean(state.projector.projectionSlide) ||
    Boolean(state.projector.bible) ||
    Boolean(state.projector.ndiOverlay?.visible) ||
    Boolean(state.projector.logoScreen?.visible) ||
    Boolean(state.projector.blackout);

  const effectiveConfig: OutputConfig = hasDedicatedProjectorContent
    ? state.projector
    : {
        ...state.stream,
        // When mirroring Program to Projector, keep it clean
        captionTitle: state.stream.captionTitle || "PROGRAM OUTPUT",
      };

  return (
    <div
      className="group relative flex h-screen w-screen items-center justify-center overflow-hidden bg-black select-none"
      onMouseMove={() => {
        setShowControls(true);
        window.clearTimeout((window as unknown as { _ctrlTimer?: number })._ctrlTimer);
        (window as unknown as { _ctrlTimer?: number })._ctrlTimer = window.setTimeout(
          () => setShowControls(false),
          2500
        );
      }}
      onDoubleClick={toggleFullscreen}
    >
      <div className="w-full max-w-[177.78vh]">
        <StageCanvas
          config={effectiveConfig}
          webcamStream={streams.webcam}
          screenStream={streams.screen}
          bibleAppStream={streams.bible}
          lowerThirds={state.lowerThirds}
          ndiUrl={effectiveConfig.ndiOverlay?.ndiUrl || state.projector.ndiOverlay?.ndiUrl}
          cleanOutput
        />
      </div>

      {/* Floating Hover Controls (Auto-fades after 2.5s) */}
      <div
        className={`absolute bottom-4 right-4 z-50 flex items-center gap-2 rounded-xl border border-white/20 bg-black/80 px-3 py-1.5 backdrop-blur-md transition-opacity duration-300 ${
          showControls ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
      >
        <div className="flex items-center gap-1.5 text-xs text-zinc-300">
          <Monitor className="h-3.5 w-3.5 text-gold-400" />
          <span className="font-bold">
            {hasDedicatedProjectorContent ? "Projector Stage" : "Auto-Mirroring Program"}
          </span>
          <span className="text-[10px] text-zinc-500 font-mono">1080p Output</span>
        </div>
        <div className="h-3 w-px bg-white/20" />
        <button
          type="button"
          onClick={toggleFullscreen}
          className="rounded p-1 text-zinc-300 hover:bg-white/10 hover:text-white"
          title="Toggle Fullscreen (or Double-Click)"
        >
          {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );
};
