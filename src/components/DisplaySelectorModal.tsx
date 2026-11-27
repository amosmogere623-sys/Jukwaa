import React, { useEffect, useState } from "react";
import { Check, ExternalLink, Monitor, MonitorUp, RefreshCw, Sparkles, Tv, X } from "lucide-react";
import { DisplayOutputConfig } from "../types/broadcast";

export interface DetectedMonitor {
  id: string;
  name: string;
  isPrimary: boolean;
  width: number;
  height: number;
  left: number;
  top: number;
  recommendedRole: "control" | "projector";
}

interface DisplaySelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  isProjecting: boolean;
  onOpenProjector: (fullscreen?: boolean, monitor?: DetectedMonitor) => void;
  onToggleFreeze: () => void;
  isFrozen: boolean;
  onToggleBlackout: () => void;
  isBlackout: boolean;
}

export const DisplaySelectorModal: React.FC<DisplaySelectorModalProps> = ({
  isOpen,
  onClose,
  isProjecting,
  onOpenProjector,
  onToggleFreeze,
  isFrozen,
  onToggleBlackout,
  isBlackout,
}) => {
  const [monitors, setMonitors] = useState<DetectedMonitor[]>([]);
  const [selectedMonitorId, setSelectedMonitorId] = useState<string>("monitor-2");
  const [outputMode, setOutputMode] = useState<DisplayOutputConfig["mode"]>("program");
  const [detecting, setDetecting] = useState<boolean>(false);

  const detectMonitors = async () => {
    setDetecting(true);
    const detected: DetectedMonitor[] = [];

    try {
      // Try Multi-Screen Window Placement API if supported
      const getDetails = (window as unknown as { getScreenDetails?: () => Promise<{ screens: Array<{ availWidth: number; availHeight: number; left: number; top: number; isPrimary: boolean; label?: string }> }> }).getScreenDetails;
      if (getDetails) {
        const details = await getDetails();
        details.screens.forEach((sc, idx) => {
          detected.push({
            id: `screen-${idx + 1}`,
            name: sc.label || `Display ${idx + 1} (${sc.availWidth}x${sc.availHeight})`,
            isPrimary: sc.isPrimary,
            width: sc.availWidth,
            height: sc.availHeight,
            left: sc.left,
            top: sc.top,
            recommendedRole: sc.isPrimary ? "control" : "projector",
          });
        });
      }
    } catch {
      // Permission prompt declined or API not yet exposed in browser context
    }

    // If no multi-screen API was available, provide the standard dual-monitor setup
    if (detected.length === 0) {
      const primaryW = window.screen.availWidth || 1920;
      const primaryH = window.screen.availHeight || 1080;
      detected.push({
        id: "monitor-1",
        name: `Display 1 (Primary - Studio Control)`,
        isPrimary: true,
        width: primaryW,
        height: primaryH,
        left: 0,
        top: 0,
        recommendedRole: "control",
      });
      detected.push({
        id: "monitor-2",
        name: `Display 2 (HDMI / External Church Projector)`,
        isPrimary: false,
        width: 1920,
        height: 1080,
        left: primaryW,
        top: 0,
        recommendedRole: "projector",
      });
    }

    setMonitors(detected);
    const projectorChoice = detected.find((m) => !m.isPrimary) || detected[0];
    if (projectorChoice) {
      setSelectedMonitorId(projectorChoice.id);
    }
    setDetecting(false);
  };

  useEffect(() => {
    if (isOpen) {
      detectMonitors();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const activeMonitor = monitors.find((m) => m.id === selectedMonitorId) || monitors[1] || monitors[0];

  const handleLaunchProjector = (fullscreen: boolean) => {
    onOpenProjector(fullscreen, activeMonitor);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="flex w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-obsidian-700 bg-obsidian-900 shadow-2xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-obsidian-800 bg-obsidian-950 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-gold-500/40 bg-gold-500/10 text-gold-400">
              <Monitor className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-black uppercase tracking-wider text-gold-300">
                Display & Projector Output Configuration
              </h2>
              <p className="text-[11px] text-zinc-400">
                Route Program / Stage Output to secondary projector or external TV screen
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-zinc-400 hover:bg-obsidian-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex flex-col gap-5 p-6">
          {/* Status Banner */}
          <div className="flex items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-950/20 px-4 py-3">
            <div className="flex items-center gap-2.5">
              <span className={`h-2.5 w-2.5 rounded-full ${isProjecting ? "animate-pulse bg-emerald-400" : "bg-zinc-500"}`} />
              <span className="text-xs font-bold text-zinc-200">
                Projector Status:{" "}
                <span className={isProjecting ? "text-emerald-400 font-black uppercase" : "text-zinc-400 uppercase"}>
                  {isProjecting ? "Active / Connected" : "Ready / Standby"}
                </span>
              </span>
            </div>
            <button
              type="button"
              onClick={detectMonitors}
              className="flex items-center gap-1.5 rounded-lg border border-obsidian-700 bg-obsidian-800 px-2.5 py-1 text-[11px] font-bold text-zinc-300 hover:text-gold-300"
            >
              <RefreshCw className={`h-3 w-3 ${detecting ? "animate-spin text-gold-400" : ""}`} />
              Auto-Detect Monitors
            </button>
          </div>

          {/* Section 1: Choose Monitor */}
          <div>
            <label className="mb-2 block text-xs font-black uppercase tracking-wider text-zinc-300">
              1. Select Projector / TV Monitor:
            </label>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {monitors.map((mon) => {
                const isSelected = mon.id === selectedMonitorId;
                return (
                  <button
                    key={mon.id}
                    type="button"
                    onClick={() => setSelectedMonitorId(mon.id)}
                    className={`flex flex-col rounded-2xl border-2 p-4 text-left transition ${
                      isSelected
                        ? "border-gold-500 bg-gold-500/10 shadow-lg shadow-gold-500/10"
                        : "border-obsidian-700 bg-obsidian-950 hover:border-obsidian-600"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Tv className={`h-4 w-4 ${isSelected ? "text-gold-400" : "text-zinc-500"}`} />
                        <span className="text-xs font-black text-zinc-100">{mon.name}</span>
                      </div>
                      {isSelected && <Check className="h-4 w-4 text-gold-400" />}
                    </div>

                    <div className="mt-3 flex items-center justify-between text-[11px] text-zinc-400 font-mono">
                      <span>{mon.width} x {mon.height}</span>
                      <span className={`rounded px-1.5 py-0.5 text-[9px] font-bold uppercase ${
                        mon.isPrimary ? "bg-blue-500/20 text-blue-300" : "bg-emerald-500/20 text-emerald-300"
                      }`}>
                        {mon.isPrimary ? "Primary (Control)" : "Recommended Projector"}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section 2: Output Content Mode */}
          <div>
            <label className="mb-2 block text-xs font-black uppercase tracking-wider text-zinc-300">
              2. Projector Output Mode:
            </label>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <button
                type="button"
                onClick={() => setOutputMode("program")}
                className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border p-3 text-center transition ${
                  outputMode === "program"
                    ? "border-gold-500 bg-gold-500/15 text-gold-300 font-black"
                    : "border-obsidian-700 bg-obsidian-950 text-zinc-400 hover:border-obsidian-600"
                }`}
              >
                <Sparkles className="h-4 w-4 text-gold-400" />
                <span className="text-[11px] uppercase">Mirror Program</span>
                <span className="text-[9px] text-zinc-500">Live Switcher</span>
              </button>

              <button
                type="button"
                onClick={() => setOutputMode("lyrics")}
                className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border p-3 text-center transition ${
                  outputMode === "lyrics"
                    ? "border-gold-500 bg-gold-500/15 text-gold-300 font-black"
                    : "border-obsidian-700 bg-obsidian-950 text-zinc-400 hover:border-obsidian-600"
                }`}
              >
                <MonitorUp className="h-4 w-4 text-emerald-400" />
                <span className="text-[11px] uppercase">Lyrics / Slides</span>
                <span className="text-[9px] text-zinc-500">Worship Song Feed</span>
              </button>

              <button
                type="button"
                onClick={() => setOutputMode("bible")}
                className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border p-3 text-center transition ${
                  outputMode === "bible"
                    ? "border-gold-500 bg-gold-500/15 text-gold-300 font-black"
                    : "border-obsidian-700 bg-obsidian-950 text-zinc-400 hover:border-obsidian-600"
                }`}
              >
                <Tv className="h-4 w-4 text-blue-400" />
                <span className="text-[11px] uppercase">NDI Bible Show</span>
                <span className="text-[9px] text-zinc-500">Network Bible</span>
              </button>

              <button
                type="button"
                onClick={onToggleFreeze}
                className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border p-3 text-center transition ${
                  isFrozen
                    ? "border-blue-500 bg-blue-500/20 text-blue-300 font-black"
                    : "border-obsidian-700 bg-obsidian-950 text-zinc-400 hover:border-obsidian-600"
                }`}
              >
                <span className="text-sm">❄️</span>
                <span className="text-[11px] uppercase">{isFrozen ? "Unfreeze" : "Freeze Slide"}</span>
                <span className="text-[9px] text-zinc-500">Hold Screen</span>
              </button>
            </div>
          </div>

          {/* Quick Controls: Blackout */}
          <div className="flex items-center justify-between rounded-xl border border-obsidian-800 bg-obsidian-950 p-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-zinc-200">Emergency Stage Blackout:</span>
              <span className="text-[10px] text-zinc-500">Blanks projector to solid black instantly</span>
            </div>
            <button
              type="button"
              onClick={onToggleBlackout}
              className={`rounded-lg px-3 py-1.5 text-xs font-black uppercase tracking-wider transition ${
                isBlackout
                  ? "bg-red-600 text-white animate-pulse"
                  : "border border-obsidian-700 bg-obsidian-800 text-zinc-300 hover:bg-obsidian-700"
              }`}
            >
              {isBlackout ? "Blackout Active" : "Blackout"}
            </button>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-end gap-3 border-t border-obsidian-800 bg-obsidian-950 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-obsidian-700 bg-obsidian-800 px-4 py-2 text-xs font-bold text-zinc-300 hover:bg-obsidian-700"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => handleLaunchProjector(false)}
            className="flex items-center gap-2 rounded-xl border border-gold-500/60 bg-gold-500/20 px-4 py-2 text-xs font-black uppercase tracking-wider text-gold-300 hover:bg-gold-500/30"
          >
            <ExternalLink className="h-4 w-4" />
            Open on Display
          </button>
          <button
            type="button"
            onClick={() => handleLaunchProjector(true)}
            className="flex items-center gap-2 rounded-xl bg-gold-500 px-5 py-2 text-xs font-black uppercase tracking-wider text-obsidian-950 shadow-lg hover:bg-gold-400 active:scale-95"
          >
            <Monitor className="h-4 w-4" />
            Launch Fullscreen Projector
          </button>
        </div>
      </div>
    </div>
  );
};