import React, { useState } from "react";
import {
  AlignLeft,
  ArrowLeft,
  Check,
  ChevronRight,
  Eye,
  EyeOff,
  Layers,
  MessageSquare,
  Palette,
  Plus,
  Trash2,
  X,
} from "lucide-react";

import { LowerThirdItem, LowerThirdStyle, LowerThirdTheme } from "../types/broadcast";

export type { LowerThirdItem, LowerThirdStyle, LowerThirdTheme };

interface LowerThirdPanelProps {
  items: LowerThirdItem[];
  onItemsChange: (items: LowerThirdItem[]) => void;
}

const STYLE_LABELS: Record<LowerThirdStyle, string> = {
  "bar-left":    "Name Bar (Left)",
  "bar-center":  "Name Bar (Center)",
  "bar-right":   "Name Bar (Right)",
  "news-lower":  "News Lower Third",
  "church-name": "Speaker / Church",
  "score-bug":   "Score Bug",
  "ticker":      "Ticker / Crawl",
};

const THEME_COLORS: Record<LowerThirdTheme, { bar: string; text: string; badge: string }> = {
  gold:  { bar: "bg-gold-500",   text: "text-obsidian-950", badge: "border-gold-500/60 text-gold-300" },
  red:   { bar: "bg-red-600",    text: "text-white",        badge: "border-red-500/60 text-red-300" },
  blue:  { bar: "bg-blue-600",   text: "text-white",        badge: "border-blue-500/60 text-blue-300" },
  white: { bar: "bg-white",      text: "text-black",        badge: "border-zinc-300/60 text-zinc-200" },
  green: { bar: "bg-emerald-600",text: "text-white",        badge: "border-emerald-500/60 text-emerald-300" },
  black: { bar: "bg-black",      text: "text-white",        badge: "border-zinc-700 text-zinc-300" },
};

function newItem(): LowerThirdItem {
  return {
    id: `lt-${Date.now()}`,
    style: "church-name",
    theme: "gold",
    primaryText: "Speaker Name",
    secondaryText: "Title / Position",
    visible: false,
  };
}

/** Renders a mini preview of a lower-third in the preview monitor */
export const LowerThirdOverlay: React.FC<{ items: LowerThirdItem[] }> = ({ items }) => {
  const visible = items.filter((i) => i.visible);
  if (visible.length === 0) return null;

  return (
    <>
      {visible.map((item, idx) => {
        const tc = THEME_COLORS[item.theme];
        const bottom = idx === 0 ? "bottom-16" : `bottom-${16 + idx * 20}`;

        if (item.style === "ticker") {
          return (
            <div key={item.id} className={`pointer-events-none absolute inset-x-0 bottom-0 z-30 flex h-7 items-center overflow-hidden ${tc.bar}`}>
              <div className="animate-marquee whitespace-nowrap px-3">
                <span className={`text-[11px] font-bold ${tc.text}`}>
                  {item.primaryText}&nbsp;&nbsp;•&nbsp;&nbsp;{item.secondaryText}
                </span>
              </div>
            </div>
          );
        }

        if (item.style === "score-bug") {
          return (
            <div key={item.id} className="pointer-events-none absolute right-4 top-4 z-30 flex flex-col items-center rounded border border-white/20 bg-black/90 px-3 py-1 backdrop-blur-sm">
              <span className={`text-sm font-black ${tc.text.replace("text-obsidian-950", "text-white")}`}>
                {item.primaryText}
              </span>
              <span className="text-[10px] font-semibold text-zinc-300">{item.secondaryText}</span>
            </div>
          );
        }

        const align =
          item.style === "bar-center" ? "items-center text-center" :
          item.style === "bar-right"  ? "items-end text-right" :
                                        "items-start text-left";

        return (
          <div
            key={item.id}
            className={`pointer-events-none absolute inset-x-0 ${bottom} z-30 flex flex-col px-5 pb-2`}
            style={{ bottom: `${3.5 + idx * 4}rem` }}
          >
            <div className={`flex flex-col ${align} max-w-md`}>
              <div className={`${tc.bar} px-3 py-0.5`}>
                <span className={`text-sm font-black tracking-wide ${tc.text}`}>
                  {item.primaryText}
                </span>
              </div>
              {item.secondaryText && (
                <div className="mt-0.5 bg-black/80 px-3 py-0.5">
                  <span className="text-[11px] font-semibold text-zinc-200">
                    {item.secondaryText}
                  </span>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </>
  );
};

export const LowerThirdPanel: React.FC<LowerThirdPanelProps> = ({ items, onItemsChange }) => {
  const [editId, setEditId] = useState<string | null>(null);

  const addItem = () => {
    const item = newItem();
    onItemsChange([...items, item]);
    setEditId(item.id);
  };

  const removeItem = (id: string) => {
    onItemsChange(items.filter((i) => i.id !== id));
    if (editId === id) setEditId(null);
  };

  const toggleVisible = (id: string) => {
    onItemsChange(items.map((i) => (i.id === id ? { ...i, visible: !i.visible } : i)));
  };

  const updateItem = (id: string, patch: Partial<LowerThirdItem>) => {
    onItemsChange(items.map((i) => (i.id === id ? { ...i, ...patch } : i)));
  };

  const hideAll = () => onItemsChange(items.map((i) => ({ ...i, visible: false })));

  const editItem = items.find((i) => i.id === editId);

  return (
    <div className="rounded-xl border border-obsidian-700 bg-obsidian-900/95">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-obsidian-700/80 px-3 py-2">
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 text-gold-400" />
          <span className="text-xs font-black uppercase tracking-wider text-zinc-200">
            Lower Thirds & Graphics
          </span>
          {items.some((i) => i.visible) && (
            <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[9px] font-bold text-emerald-300">
              LIVE
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {items.some((i) => i.visible) && (
            <button type="button" onClick={hideAll}
              className="rounded-lg border border-obsidian-700 bg-obsidian-800 px-2.5 py-1 text-[11px] font-bold text-zinc-300 hover:text-white">
              Hide All
            </button>
          )}
          <button type="button" onClick={addItem}
            className="flex items-center gap-1.5 rounded-lg bg-gold-500 px-3 py-1.5 text-xs font-black uppercase text-obsidian-950 hover:bg-gold-400 active:scale-95">
            <Plus className="h-3.5 w-3.5" /> Add
          </button>
        </div>
      </div>

      <div className="p-3">
        {items.length === 0 ? (
          <button type="button" onClick={addItem}
            className="flex h-20 w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-obsidian-700 text-zinc-500 hover:border-gold-500/50 hover:text-gold-400">
            <Plus className="h-5 w-5" />
            <span className="text-xs font-bold uppercase tracking-wider">Add a Lower Third</span>
          </button>
        ) : (
          <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
            {/* Item list */}
            <div className="space-y-1.5">
              {items.map((item) => {
                const tc = THEME_COLORS[item.theme];
                const isEditing = editId === item.id;
                return (
                  <div key={item.id}
                    className={`flex items-center gap-2 rounded-lg border p-2 transition ${
                      item.visible ? "border-emerald-500/60 bg-obsidian-900" :
                      isEditing   ? "border-gold-500/50 bg-obsidian-800/70" :
                                    "border-obsidian-700 bg-obsidian-950"
                    }`}
                  >
                    {/* Color swatch */}
                    <div className={`h-8 w-1.5 shrink-0 rounded-full ${tc.bar}`} />

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[11px] font-bold text-zinc-200">{item.primaryText}</p>
                      <p className="truncate text-[10px] text-zinc-500">{STYLE_LABELS[item.style]}</p>
                    </div>

                    <div className="flex items-center gap-1">
                      <button type="button" onClick={() => toggleVisible(item.id)}
                        className={`rounded p-1 transition ${item.visible ? "text-emerald-400" : "text-zinc-500 hover:text-zinc-200"}`}
                        title={item.visible ? "Hide" : "Show on Output"}>
                        {item.visible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                      </button>
                      <button type="button" onClick={() => setEditId(isEditing ? null : item.id)}
                        className={`rounded p-1 ${isEditing ? "text-gold-400" : "text-zinc-500 hover:text-zinc-200"}`}>
                        <Palette className="h-3.5 w-3.5" />
                      </button>
                      <button type="button" onClick={() => removeItem(item.id)}
                        className="rounded p-1 text-zinc-600 hover:text-red-400">
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Edit panel */}
            <div className="rounded-xl border border-obsidian-700 bg-obsidian-950/70 p-3">
              {editItem ? (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase text-gold-400">Edit Lower Third</span>
                    <button type="button" onClick={() => setEditId(null)}>
                      <X className="h-3.5 w-3.5 text-zinc-500 hover:text-white" />
                    </button>
                  </div>

                  {/* Style selector */}
                  <div>
                    <label className="mb-1 block text-[10px] font-semibold uppercase text-zinc-500">Style</label>
                    <select
                      value={editItem.style}
                      onChange={(e) => updateItem(editItem.id, { style: e.target.value as LowerThirdStyle })}
                      className="w-full rounded border border-obsidian-700 bg-obsidian-800 px-2 py-1.5 text-xs text-zinc-200"
                    >
                      {Object.entries(STYLE_LABELS).map(([k, v]) => (
                        <option key={k} value={k}>{v}</option>
                      ))}
                    </select>
                  </div>

                  {/* Primary text */}
                  <div>
                    <label className="mb-1 block text-[10px] font-semibold uppercase text-zinc-500">
                      <AlignLeft className="mr-1 inline h-3 w-3" />
                      Primary Text
                    </label>
                    <input type="text" value={editItem.primaryText}
                      onChange={(e) => updateItem(editItem.id, { primaryText: e.target.value })}
                      className="w-full rounded border border-obsidian-700 bg-obsidian-900 px-2.5 py-1.5 text-xs text-zinc-100 outline-none focus:border-gold-500"
                      placeholder="Name / Score / Headline"
                    />
                  </div>

                  {/* Secondary text */}
                  <div>
                    <label className="mb-1 block text-[10px] font-semibold uppercase text-zinc-500">
                      <MessageSquare className="mr-1 inline h-3 w-3" />
                      Secondary Text
                    </label>
                    <input type="text" value={editItem.secondaryText}
                      onChange={(e) => updateItem(editItem.id, { secondaryText: e.target.value })}
                      className="w-full rounded border border-obsidian-700 bg-obsidian-900 px-2.5 py-1.5 text-xs text-zinc-100 outline-none focus:border-gold-500"
                      placeholder="Title / Subtitle / Details"
                    />
                  </div>

                  {/* Theme colour swatches */}
                  <div>
                    <label className="mb-1 block text-[10px] font-semibold uppercase text-zinc-500">Colour</label>
                    <div className="flex gap-1.5">
                      {Object.keys(THEME_COLORS).map((t) => {
                        const tc = THEME_COLORS[t as LowerThirdTheme];
                        return (
                          <button key={t} type="button"
                            onClick={() => updateItem(editItem.id, { theme: t as LowerThirdTheme })}
                            className={`relative h-6 w-6 rounded-full ${tc.bar} border-2 ${editItem.theme === t ? "border-white scale-110" : "border-transparent"}`}
                            title={t}
                          >
                            {editItem.theme === t && <Check className="absolute inset-0 m-auto h-3 w-3 text-white drop-shadow" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex gap-1.5">
                    <button type="button" onClick={() => toggleVisible(editItem.id)}
                      className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-[11px] font-black uppercase transition ${
                        editItem.visible ? "bg-emerald-600 text-white" : "border border-obsidian-700 bg-obsidian-800 text-zinc-300 hover:bg-obsidian-700"
                      }`}>
                      {editItem.visible ? <><EyeOff className="h-3 w-3" /> Hide</> : <><Eye className="h-3 w-3" /> Show on Air</>}
                    </button>
                    <button type="button" onClick={() => { setEditId(null); }}
                      className="flex items-center gap-1 rounded-lg border border-obsidian-700 bg-obsidian-800 px-3 py-2 text-[11px] font-bold text-zinc-300">
                      <ArrowLeft className="h-3 w-3" /> Done
                    </button>
                  </div>

                  {/* Live mini preview */}
                  <div className="relative h-14 overflow-hidden rounded-lg bg-black">
                    <div className="absolute inset-0 bg-gradient-to-br from-zinc-900 to-black opacity-70" />
                    {editItem.style === "ticker" ? (
                      <div className={`absolute inset-x-0 bottom-0 flex h-7 items-center ${THEME_COLORS[editItem.theme].bar}`}>
                        <span className={`px-3 text-[11px] font-bold ${THEME_COLORS[editItem.theme].text}`}>
                          {editItem.primaryText} • {editItem.secondaryText}
                        </span>
                      </div>
                    ) : (
                      <div className="absolute bottom-2 left-2 flex flex-col">
                        <div className={`${THEME_COLORS[editItem.theme].bar} px-2 py-0.5`}>
                          <span className={`text-[10px] font-black ${THEME_COLORS[editItem.theme].text}`}>{editItem.primaryText}</span>
                        </div>
                        <div className="bg-black/80 px-2 py-0.5">
                          <span className="text-[9px] font-semibold text-zinc-200">{editItem.secondaryText}</span>
                        </div>
                      </div>
                    )}
                    <div className="absolute right-1.5 top-1.5 rounded bg-black/60 px-1.5 py-0.5">
                      <span className="text-[8px] font-bold uppercase text-zinc-400">Preview</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-2 py-4 text-center text-zinc-500">
                  <Palette className="h-8 w-8 text-gold-400/30" />
                  <p className="text-xs text-zinc-400">
                    Click <ChevronRight className="inline h-3 w-3" /> to edit any item
                  </p>
                  <button type="button" onClick={addItem}
                    className="mt-1 rounded-lg border border-obsidian-700 bg-obsidian-800 px-3 py-1.5 text-xs font-bold text-zinc-200 hover:text-gold-300">
                    Add Another
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
