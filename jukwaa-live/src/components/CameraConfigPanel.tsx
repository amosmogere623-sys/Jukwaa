import React from "react";
import {
  ArrowRight,
  Camera,
  Crop,
  FlipHorizontal,
  FlipVertical,
  Mic,
  RotateCcw,
  Sliders,
  Sun,
  ZoomIn,
} from "lucide-react";
import { AudioDevice, CameraConfig, CameraDevice } from "../types/broadcast";

interface CameraConfigPanelProps {
  config: CameraConfig;
  onChange: (cfg: CameraConfig) => void;
  cameras: CameraDevice[];
  audioInputs: AudioDevice[];
  selectedCameraId: string;
  onSelectCamera: (id: string) => void;
  onTakeLive: () => void;
  isLive: boolean;
  layoutPosition: "fullscreen" | "side-by-side" | "pip";
  onChangeLayoutPosition: (layout: "fullscreen" | "side-by-side" | "pip") => void;
}

export const DEFAULT_CAMERA_CONFIG: CameraConfig = {
  resolution: "1080p",
  fps: 60,
  aspectRatio: "16:9",
  zoom: 1.0,
  flip: false,
  mirror: false,
  brightness: 100,
  contrast: 100,
  cameraName: "USB Video Capture (HDMI In)",
};

export const CameraConfigPanel: React.FC<CameraConfigPanelProps> = ({
  config,
  onChange,
  cameras,
  audioInputs,
  selectedCameraId,
  onSelectCamera,
  onTakeLive,
  isLive: _isLive,
  layoutPosition,
  onChangeLayoutPosition,
}) => {
  const patch = (p: Partial<CameraConfig>) => {
    onChange({ ...config, ...p });
  };

  const handleResetTransforms = () => {
    patch({
      zoom: 1.0,
      flip: false,
      mirror: false,
      brightness: 100,
      contrast: 100,
      aspectRatio: "16:9",
    });
  };

  return (
    <div className="flex flex-col gap-2.5 rounded-xl border border-emerald-500/40 bg-obsidian-900/95 p-2.5 shadow-lg">
      {/* Header & Camera Selector */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-obsidian-800 pb-2">
        <div className="flex items-center gap-2">
          <Camera className="h-4 w-4 text-emerald-400" />
          <span className="text-xs font-black uppercase tracking-wider text-emerald-300">
            External Camera Config (PREPARE)
          </span>
        </div>
        <button
          type="button"
          onClick={handleResetTransforms}
          className="flex items-center gap-1 rounded border border-obsidian-700 bg-obsidian-800 px-2 py-0.5 text-[10px] font-bold text-zinc-400 hover:text-white"
          title="Reset Zoom, Flip, Brightness to default"
        >
          <RotateCcw className="h-2.5 w-2.5" />
          Reset Adjustments
        </button>
      </div>

      {/* Select Camera Source */}
      <div className="flex flex-col gap-1">
        <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
          Camera / Capture Card:
        </label>
        <select
          value={selectedCameraId}
          onChange={(e) => {
            onSelectCamera(e.target.value);
            const found = cameras.find((c) => c.deviceId === e.target.value);
            if (found) patch({ cameraName: found.label });
          }}
          className="w-full rounded-lg border border-obsidian-700 bg-obsidian-950 px-2.5 py-1.5 text-xs font-semibold text-zinc-200 outline-none focus:border-emerald-500"
        >
          {cameras.map((c) => (
            <option key={c.deviceId} value={c.deviceId}>
              {c.label}
            </option>
          ))}
        </select>
      </div>

      {/* Resolution & FPS */}
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
            Resolution:
          </label>
          <div className="mt-1 grid grid-cols-2 gap-1 sm:grid-cols-4">
            {(["1080p", "720p", "4K", "480p"] as const).map((res) => (
              <button
                key={res}
                type="button"
                onClick={() => patch({ resolution: res })}
                className={`rounded border py-1 text-[10px] font-bold transition ${
                  config.resolution === res
                    ? "border-emerald-500 bg-emerald-500/20 text-emerald-300"
                    : "border-obsidian-700 bg-obsidian-950 text-zinc-400 hover:border-obsidian-600"
                }`}
              >
                {res}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
            Frame Rate (FPS):
          </label>
          <div className="mt-1 grid grid-cols-3 gap-1">
            {([60, 30, 24] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => patch({ fps: f })}
                className={`rounded border py-1 text-[10px] font-bold transition ${
                  config.fps === f
                    ? "border-emerald-500 bg-emerald-500/20 text-emerald-300"
                    : "border-obsidian-700 bg-obsidian-950 text-zinc-400 hover:border-obsidian-600"
                }`}
              >
                {f} FPS
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Crop / Aspect Ratio & Flip / Mirror */}
      <div className="grid grid-cols-2 gap-2">
        <div>
          <div className="flex items-center gap-1">
            <Crop className="h-3 w-3 text-gold-400" />
            <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
              Aspect Ratio / Crop:
            </label>
          </div>
          <div className="mt-1 grid grid-cols-3 gap-1">
            {(["16:9", "4:3", "9:16"] as const).map((ratio) => (
              <button
                key={ratio}
                type="button"
                onClick={() => patch({ aspectRatio: ratio })}
                className={`rounded border py-1 text-[10px] font-bold transition ${
                  config.aspectRatio === ratio
                    ? "border-emerald-500 bg-emerald-500/20 text-emerald-300"
                    : "border-obsidian-700 bg-obsidian-950 text-zinc-400 hover:border-obsidian-600"
                }`}
              >
                {ratio}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
            Orientation & Flip:
          </label>
          <div className="mt-1 grid grid-cols-2 gap-1">
            <button
              type="button"
              onClick={() => patch({ mirror: !config.mirror })}
              className={`flex items-center justify-center gap-1 rounded border py-1 text-[10px] font-bold transition ${
                config.mirror
                  ? "border-emerald-500 bg-emerald-500/20 text-emerald-300"
                  : "border-obsidian-700 bg-obsidian-950 text-zinc-400"
              }`}
            >
              <FlipHorizontal className="h-3 w-3" />
              Mirror
            </button>
            <button
              type="button"
              onClick={() => patch({ flip: !config.flip })}
              className={`flex items-center justify-center gap-1 rounded border py-1 text-[10px] font-bold transition ${
                config.flip
                  ? "border-emerald-500 bg-emerald-500/20 text-emerald-300"
                  : "border-obsidian-700 bg-obsidian-950 text-zinc-400"
              }`}
            >
              <FlipVertical className="h-3 w-3" />
              Flip
            </button>
          </div>
        </div>
      </div>

      {/* Zoom, Brightness, Contrast Sliders */}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        {/* Zoom */}
        <div className="flex flex-col gap-1 rounded-lg border border-obsidian-800 bg-obsidian-950 p-2">
          <div className="flex items-center justify-between text-[10px]">
            <span className="flex items-center gap-1 font-bold text-zinc-400">
              <ZoomIn className="h-3 w-3 text-gold-400" /> Zoom
            </span>
            <span className="font-mono text-emerald-400">{config.zoom.toFixed(1)}x</span>
          </div>
          <input
            type="range"
            min={1.0}
            max={3.0}
            step={0.1}
            value={config.zoom}
            onChange={(e) => patch({ zoom: parseFloat(e.target.value) })}
            className="h-1.5 w-full cursor-pointer accent-emerald-500"
          />
        </div>

        {/* Brightness */}
        <div className="flex flex-col gap-1 rounded-lg border border-obsidian-800 bg-obsidian-950 p-2">
          <div className="flex items-center justify-between text-[10px]">
            <span className="flex items-center gap-1 font-bold text-zinc-400">
              <Sun className="h-3 w-3 text-amber-400" /> Brightness
            </span>
            <span className="font-mono text-emerald-400">{config.brightness}%</span>
          </div>
          <input
            type="range"
            min={50}
            max={150}
            step={5}
            value={config.brightness}
            onChange={(e) => patch({ brightness: parseInt(e.target.value, 10) })}
            className="h-1.5 w-full cursor-pointer accent-emerald-500"
          />
        </div>

        {/* Contrast */}
        <div className="flex flex-col gap-1 rounded-lg border border-obsidian-800 bg-obsidian-950 p-2">
          <div className="flex items-center justify-between text-[10px]">
            <span className="flex items-center gap-1 font-bold text-zinc-400">
              <Sliders className="h-3 w-3 text-blue-400" /> Contrast
            </span>
            <span className="font-mono text-emerald-400">{config.contrast}%</span>
          </div>
          <input
            type="range"
            min={50}
            max={150}
            step={5}
            value={config.contrast}
            onChange={(e) => patch({ contrast: parseInt(e.target.value, 10) })}
            className="h-1.5 w-full cursor-pointer accent-emerald-500"
          />
        </div>
      </div>

      {/* Audio Source Binding */}
      <div className="flex flex-col gap-1">
        <div className="flex items-center justify-between">
          <label className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-zinc-400">
            <Mic className="h-3 w-3 text-gold-400" /> Audio Source Binding:
          </label>
          <span className="text-[10px] text-zinc-500">Audio syncs with this camera</span>
        </div>
        <select
          value={config.audioDeviceId || ""}
          onChange={(e) => patch({ audioDeviceId: e.target.value })}
          className="w-full rounded-lg border border-obsidian-700 bg-obsidian-950 px-2.5 py-1 text-xs text-zinc-200 outline-none focus:border-emerald-500"
        >
          <option value="">Default / Embedded HDMI Audio</option>
          {audioInputs.map((a) => (
            <option key={a.deviceId} value={a.deviceId}>
              {a.label}
            </option>
          ))}
        </select>
      </div>

      {/* Layout Box with Camera Name, Resolution, Position, Test Badge, and Take Live Button */}
      <div className="flex flex-col gap-2 rounded-xl border border-obsidian-750 bg-obsidian-950/80 p-2.5">
        <div className="flex flex-wrap items-center justify-between gap-1 text-[11px]">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-bold text-zinc-200">
              {config.cameraName || "USB Camera / Capture Card"}
            </span>
            <span className="rounded bg-obsidian-800 px-1.5 py-0.5 font-mono text-[9px] text-gold-400">
              {config.resolution} @ {config.fps}fps ({config.aspectRatio})
            </span>
          </div>

          <span className="rounded border border-emerald-500/40 bg-emerald-500/10 px-2 py-0.5 text-[9px] font-black uppercase tracking-wider text-emerald-300">
            TEST IN PREPARE
          </span>
        </div>

        {/* Position Selector */}
        <div className="flex items-center justify-between gap-2 border-t border-obsidian-800 pt-2">
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-bold uppercase text-zinc-400">Position:</span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onChangeLayoutPosition("fullscreen")}
                className={`rounded px-2 py-1 text-[10px] font-bold transition ${
                  layoutPosition === "fullscreen"
                    ? "bg-emerald-500 text-obsidian-950"
                    : "bg-obsidian-800 text-zinc-400 hover:text-white"
                }`}
              >
                Fullscreen
              </button>
              <button
                type="button"
                onClick={() => onChangeLayoutPosition("side-by-side")}
                className={`rounded px-2 py-1 text-[10px] font-bold transition ${
                  layoutPosition === "side-by-side"
                    ? "bg-emerald-500 text-obsidian-950"
                    : "bg-obsidian-800 text-zinc-400 hover:text-white"
                }`}
              >
                Split 50/50
              </button>
              <button
                type="button"
                onClick={() => onChangeLayoutPosition("pip")}
                className={`rounded px-2 py-1 text-[10px] font-bold transition ${
                  layoutPosition === "pip"
                    ? "bg-emerald-500 text-obsidian-950"
                    : "bg-obsidian-800 text-zinc-400 hover:text-white"
                }`}
              >
                PiP Corner
              </button>
            </div>
          </div>

          {/* Direct TAKE TO PROGRAM Button */}
          <button
            type="button"
            onClick={onTakeLive}
            className="flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-red-600 to-red-700 px-3 py-1.5 text-xs font-black uppercase tracking-wider text-white shadow-md hover:from-red-500 hover:to-red-600 active:scale-95"
            title="Take camera with active crop/zoom live to program"
          >
            <ArrowRight className="h-3.5 w-3.5" />
            TAKE TO PROGRAM
          </button>
        </div>
      </div>
    </div>
  );
};