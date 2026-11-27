import React, { useEffect, useRef, useState } from "react";
import {
  AlarmClock,
  ChevronDown,
  ChevronUp,
  Pause,
  Play,
  RotateCcw,
  Timer,
  X,
} from "lucide-react";
import { ProjectionSlideTheme } from "../types/broadcast";

interface CountdownTimerPanelProps {
  target: "projector" | "stream" | "both";
  background: ProjectionSlideTheme;
  onProjectSlide: (
    target: "projector" | "stream" | "both",
    slide: {
      visible: boolean;
      title?: string;
      sectionLabel?: string;
      text: string;
      displayMode: "fullscreen" | "half-screen" | "lower-third";
      background: ProjectionSlideTheme;
      fontSize?: "md" | "lg" | "xl";
    }
  ) => void;
  onClearProjection: (target: "projector" | "stream" | "both") => void;
}

type Mode = "countdown" | "stopwatch" | "clock";

const PRESETS = [
  { label: "2 min", seconds: 120 },
  { label: "5 min", seconds: 300 },
  { label: "10 min", seconds: 600 },
  { label: "15 min", seconds: 900 },
  { label: "30 min", seconds: 1800 },
  { label: "1 hr", seconds: 3600 },
];

function formatTime(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function wallClock(): string {
  const now = new Date();
  const h = now.getHours();
  const m = String(now.getMinutes()).padStart(2, "0");
  const s = String(now.getSeconds()).padStart(2, "0");
  const ampm = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 || 12;
  return `${h12}:${m}:${s} ${ampm}`;
}

export const CountdownTimerPanel: React.FC<CountdownTimerPanelProps> = ({
  target,
  background,
  onProjectSlide,
  onClearProjection,
}) => {
  const [mode, setMode] = useState<Mode>("countdown");
  const [inputMinutes, setInputMinutes] = useState(5);
  const [inputSeconds, setInputSeconds] = useState(0);
  const [remaining, setRemaining] = useState(300);
  const [elapsed, setElapsed] = useState(0);
  const [clock, setClock] = useState(wallClock());
  const [running, setRunning] = useState(false);
  const [isProjected, setIsProjected] = useState(false);
  const [label, setLabel] = useState("SERVICE STARTING SOON");
  const [displayMode, setDisplayMode] = useState<"fullscreen" | "lower-third">("fullscreen");

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Live clock updater
  useEffect(() => {
    if (mode !== "clock") return;
    const id = setInterval(() => setClock(wallClock()), 1000);
    return () => clearInterval(id);
  }, [mode]);

  // Countdown / Stopwatch ticker
  useEffect(() => {
    if (!running) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }
    intervalRef.current = setInterval(() => {
      if (mode === "countdown") {
        setRemaining((prev) => {
          const next = prev - 1;
          if (next <= 0) {
            setRunning(false);
            if (isProjected) onClearProjection(target);
            return 0;
          }
          return next;
        });
      } else if (mode === "stopwatch") {
        setElapsed((prev) => prev + 1);
      }
    }, 1000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [running, mode]);

  // Live projection update while running
  useEffect(() => {
    if (!isProjected || !running) return;
    const displayValue =
      mode === "countdown"
        ? formatTime(remaining)
        : mode === "stopwatch"
        ? formatTime(elapsed)
        : clock;

    onProjectSlide(target, {
      visible: true,
      title: label,
      sectionLabel: "Timer",
      text: displayValue,
      displayMode,
      background,
      fontSize: "xl",
    });
  }, [remaining, elapsed, clock, running, isProjected]);

  const handleStart = () => {
    if (mode === "countdown") setRemaining(inputMinutes * 60 + inputSeconds);
    if (mode === "stopwatch") setElapsed(0);
    setRunning(true);
  };

  const handleProject = () => {
    const displayValue =
      mode === "countdown"
        ? formatTime(remaining)
        : mode === "stopwatch"
        ? formatTime(elapsed)
        : clock;

    onProjectSlide(target, {
      visible: true,
      title: label,
      sectionLabel: "Timer",
      text: displayValue,
      displayMode,
      background,
      fontSize: "xl",
    });
    setIsProjected(true);
  };

  const handleClear = () => {
    setIsProjected(false);
    setRunning(false);
    onClearProjection(target);
  };

  const handleReset = () => {
    setRunning(false);
    setRemaining(inputMinutes * 60 + inputSeconds);
    setElapsed(0);
  };

  const displayValue =
    mode === "countdown"
      ? formatTime(remaining)
      : mode === "stopwatch"
      ? formatTime(elapsed)
      : clock;

  return (
    <div className="rounded-xl border border-obsidian-700 bg-obsidian-900 p-4 space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Timer className="h-4 w-4 text-gold-400" />
          <span className="text-xs font-black uppercase tracking-wider text-gold-400">
            Countdown Timer
          </span>
        </div>
        <div className="flex items-center gap-1">
          {(["countdown", "stopwatch", "clock"] as Mode[]).map((m) => (
            <button
              key={m}
              onClick={() => { setMode(m); setRunning(false); }}
              className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase transition ${
                mode === m
                  ? "bg-gold-500 text-obsidian-950"
                  : "bg-obsidian-800 text-zinc-400 hover:text-zinc-200"
              }`}
            >
              {m === "countdown" ? "Count Down" : m === "stopwatch" ? "Stop Watch" : "Clock"}
            </button>
          ))}
        </div>
      </div>

      {/* Big Timer Display */}
      <div className="flex items-center justify-center rounded-xl bg-obsidian-950 border border-obsidian-800 py-4">
        <span
          className={`font-black tabular-nums tracking-widest ${
            mode === "countdown" && remaining <= 60 && running
              ? "text-red-400 text-4xl animate-pulse"
              : "text-5xl text-gold-300"
          }`}
        >
          {displayValue}
        </span>
      </div>

      {/* Countdown Presets + Custom Input */}
      {mode === "countdown" && (
        <div className="space-y-2">
          <div className="flex flex-wrap gap-1.5">
            {PRESETS.map((p) => (
              <button
                key={p.label}
                onClick={() => {
                  setInputMinutes(Math.floor(p.seconds / 60));
                  setInputSeconds(p.seconds % 60);
                  setRemaining(p.seconds);
                  setRunning(false);
                }}
                className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-obsidian-800 border border-obsidian-700 text-zinc-300 hover:border-gold-500/50 hover:text-gold-300 transition"
              >
                {p.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <div className="flex flex-col items-center gap-0.5">
              <button onClick={() => setInputMinutes((v) => Math.min(v + 1, 99))} className="text-zinc-400 hover:text-gold-400"><ChevronUp className="h-3.5 w-3.5" /></button>
              <input
                type="number"
                value={inputMinutes}
                min={0}
                max={99}
                onChange={(e) => setInputMinutes(Number(e.target.value))}
                className="w-14 rounded bg-obsidian-800 border border-obsidian-700 px-2 py-1 text-center text-sm font-bold text-zinc-100 focus:outline-none focus:border-gold-500"
              />
              <button onClick={() => setInputMinutes((v) => Math.max(v - 1, 0))} className="text-zinc-400 hover:text-gold-400"><ChevronDown className="h-3.5 w-3.5" /></button>
              <span className="text-[9px] text-zinc-500 uppercase">min</span>
            </div>
            <span className="text-2xl font-black text-zinc-500 pb-4">:</span>
            <div className="flex flex-col items-center gap-0.5">
              <button onClick={() => setInputSeconds((v) => Math.min(v + 1, 59))} className="text-zinc-400 hover:text-gold-400"><ChevronUp className="h-3.5 w-3.5" /></button>
              <input
                type="number"
                value={inputSeconds}
                min={0}
                max={59}
                onChange={(e) => setInputSeconds(Number(e.target.value))}
                className="w-14 rounded bg-obsidian-800 border border-obsidian-700 px-2 py-1 text-center text-sm font-bold text-zinc-100 focus:outline-none focus:border-gold-500"
              />
              <button onClick={() => setInputSeconds((v) => Math.max(v - 1, 0))} className="text-zinc-400 hover:text-gold-400"><ChevronDown className="h-3.5 w-3.5" /></button>
              <span className="text-[9px] text-zinc-500 uppercase">sec</span>
            </div>
            <div className="flex-1">
              <label className="text-[10px] text-zinc-400 uppercase tracking-wider block mb-1">Label</label>
              <input
                type="text"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="Label shown on screen"
                className="w-full rounded bg-obsidian-800 border border-obsidian-700 px-2.5 py-1.5 text-xs text-zinc-100 focus:outline-none focus:border-gold-500"
              />
            </div>
          </div>
        </div>
      )}

      {/* Controls Row */}
      <div className="flex items-center gap-2">
        {!running ? (
          <button
            onClick={handleStart}
            disabled={mode === "clock"}
            className="flex items-center gap-1.5 flex-1 justify-center rounded-lg bg-emerald-600 py-2 text-xs font-black uppercase text-white hover:bg-emerald-500 disabled:opacity-40 transition active:scale-95"
          >
            <Play className="h-3.5 w-3.5" /> Start
          </button>
        ) : (
          <button
            onClick={() => setRunning(false)}
            className="flex items-center gap-1.5 flex-1 justify-center rounded-lg bg-amber-600 py-2 text-xs font-black uppercase text-white hover:bg-amber-500 transition active:scale-95"
          >
            <Pause className="h-3.5 w-3.5" /> Pause
          </button>
        )}

        <button
          onClick={handleReset}
          className="flex items-center gap-1 px-3 py-2 rounded-lg bg-obsidian-800 border border-obsidian-700 text-xs font-bold text-zinc-300 hover:border-red-500/50 hover:text-red-300 transition"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>

        <select
          value={displayMode}
          onChange={(e) => setDisplayMode(e.target.value as "fullscreen" | "lower-third")}
          className="bg-obsidian-800 border border-obsidian-700 rounded-lg px-2 py-1.5 text-[11px] text-zinc-200 focus:outline-none focus:border-gold-500"
        >
          <option value="fullscreen">Fullscreen</option>
          <option value="lower-third">Lower Third</option>
        </select>

        {!isProjected ? (
          <button
            onClick={handleProject}
            className="flex items-center gap-1 px-4 py-2 rounded-lg bg-gold-500 text-obsidian-950 font-black text-xs uppercase hover:bg-gold-400 transition active:scale-95"
          >
            <AlarmClock className="h-3.5 w-3.5" /> Project
          </button>
        ) : (
          <button
            onClick={handleClear}
            className="flex items-center gap-1 px-4 py-2 rounded-lg bg-red-600 text-white font-black text-xs uppercase hover:bg-red-500 transition active:scale-95"
          >
            <X className="h-3.5 w-3.5" /> Clear
          </button>
        )}
      </div>

      {isProjected && (
        <div className="text-[11px] text-gold-400 text-center animate-pulse font-semibold">
          ⬆ Timer is LIVE on {target.toUpperCase()} output — updates every second
        </div>
      )}
    </div>
  );
};
