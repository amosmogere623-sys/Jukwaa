import React, { useMemo, useState } from "react";
import {
  BellRing,
  ChevronLeft,
  ChevronRight,
  Eraser,
  ListMusic,
  Maximize2,
  Moon,
  Music,
  Palette,
  PanelBottom,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Rows,
  Search,
  Sparkles,
  Trash2,
  Tv,
} from "lucide-react";
import {
  BibleDisplayMode,
  ProjectionSlide,
  ProjectionSlideTheme,
} from "../types/broadcast";

export interface SongSection {
  id: string;
  label: string;
  lyrics: string;
}

export interface WorshipSong {
  id: string;
  title: string;
  author: string;
  sections: SongSection[];
}

export interface AgendaItem {
  id: string;
  type: "song" | "announcement" | "logo";
  title: string;
  subtitle?: string;
  songId?: string;
  text?: string;
}

// No hardcoded songs — users build their own library, persisted to localStorage.

const BACKGROUND_OPTIONS: Array<{ id: ProjectionSlideTheme; label: string; swatch: string }> = [
  { id: "obsidian-gold", label: "Gold Stage", swatch: "from-amber-900 via-stone-950 to-black" },
  { id: "royal-blue", label: "Royal Blue", swatch: "from-blue-900 via-slate-950 to-black" },
  { id: "worship-purple", label: "Worship", swatch: "from-purple-900 via-indigo-950 to-black" },
  { id: "sunset-amber", label: "Sunrise", swatch: "from-orange-900 via-stone-900 to-black" },
  { id: "solid-black", label: "Black", swatch: "from-black to-zinc-950" },
  { id: "transparent", label: "Over Cam", swatch: "from-zinc-700/50 to-zinc-900/50" },
];

function loadSongs(): WorshipSong[] {
  try {
    const raw = localStorage.getItem("jukwaa-videopsalm-songs");
    return raw ? (JSON.parse(raw) as WorshipSong[]) : [];
  } catch {
    return [];
  }
}

const AGENDA_KEY = "jukwaa-service-agenda";

function loadAgenda(): AgendaItem[] {
  try {
    const raw = localStorage.getItem(AGENDA_KEY);
    return raw ? (JSON.parse(raw) as AgendaItem[]) : [];
  } catch {
    return [];
  }
}

function persistAgenda(items: AgendaItem[]): void {
  try {
    localStorage.setItem(AGENDA_KEY, JSON.stringify(items));
  } catch { /* ignore */ }
}

interface ProjectionSuitePanelProps {
  frozenProjector: boolean;
  blackoutActive: boolean;
  logoActive: boolean;
  alertActive: boolean;
  onToggleFreeze: () => void;
  onProjectSlide: (
    target: "projector" | "stream" | "both",
    slide: ProjectionSlide
  ) => void;
  onClearProjection: (target: "projector" | "stream" | "both") => void;
  onToggleBlackout: (target: "projector" | "stream" | "both") => void;
  onToggleLogo: (
    target: "projector" | "stream" | "both",
    title: string,
    subtitle: string
  ) => void;
  onToggleAlert: (
    target: "projector" | "stream" | "both",
    text: string,
    show: boolean
  ) => void;
}

export const ProjectionSuitePanel: React.FC<ProjectionSuitePanelProps> = ({
  frozenProjector,
  blackoutActive,
  logoActive,
  alertActive,
  onToggleFreeze,
  onProjectSlide,
  onClearProjection,
  onToggleBlackout,
  onToggleLogo,
  onToggleAlert,
}) => {
  const [tab, setTab] = useState<"songs" | "agenda" | "welcome">("songs");
  const [songs, setSongs] = useState<WorshipSong[]>(loadSongs);
  const [selectedSongId, setSelectedSongId] = useState<string>(songs[0]?.id ?? "");
  const [activeSectionIdx, setActiveSectionIdx] = useState<number>(0);
  const [search, setSearch] = useState("");
  const [addingSong, setAddingSong] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newAuthor, setNewAuthor] = useState("");
  const [newRawLyrics, setNewRawLyrics] = useState(
    "[Verse 1]\nLine one of your song\nLine two of your song\n\n[Chorus]\nChorus line one\nChorus line two"
  );

  // Projection style controls (VideoPsalm style)
  const [target, setTarget] = useState<"projector" | "stream" | "both">("projector");
  const [displayMode, setDisplayMode] = useState<BibleDisplayMode>("fullscreen");
  const [background, setBackground] = useState<ProjectionSlideTheme>("obsidian-gold");
  const [fontSize, setFontSize] = useState<"md" | "lg" | "xl">("lg");
  const [clearTextOnly, setClearTextOnly] = useState(false);

  // Agenda / Service schedule — persisted to localStorage
  const [agenda, setAgenda] = useState<AgendaItem[]>(loadAgenda);

  const setAndPersistAgenda = (updater: AgendaItem[] | ((prev: AgendaItem[]) => AgendaItem[])) => {
    setAgenda((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      persistAgenda(next);
      return next;
    });
  };

  // Welcome / Logo & Urgent Alert states — load from settings
  const [logoTitle, setLogoTitle] = useState(() => {
    try { return JSON.parse(localStorage.getItem("jukwaa-app-settings") || "{}").churchName || "WELCOME TO CHURCH"; } catch { return "WELCOME TO CHURCH"; }
  });
  const [logoSubtitle, setLogoSubtitle] = useState(() => {
    try { return JSON.parse(localStorage.getItem("jukwaa-app-settings") || "{}").churchSubtitle || "Every Stage. One App. Live to the World."; } catch { return "Every Stage. One App. Live to the World."; }
  });
  const [announceTitle, setAnnounceTitle] = useState("ANNOUNCEMENT");
  const [announceText, setAnnounceText] = useState("");
  const [alertText, setAlertText] = useState("");

  const filteredSongs = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return songs;
    return songs.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.author.toLowerCase().includes(q) ||
        s.sections.some((sec) => sec.lyrics.toLowerCase().includes(q))
    );
  }, [songs, search]);

  const currentSong = songs.find((s) => s.id === selectedSongId) || songs[0] || null;

  const saveSongs = (next: WorshipSong[]) => {
    setSongs(next);
    try {
      localStorage.setItem("jukwaa-videopsalm-songs", JSON.stringify(next));
    } catch {
      /* ignore */
    }
  };

  const projectSection = (
    song: WorshipSong,
    sectionIndex: number,
    overrides?: Partial<ProjectionSlide>
  ) => {
    const section = song.sections[sectionIndex];
    if (!section) return;
    setSelectedSongId(song.id);
    setActiveSectionIdx(sectionIndex);
    setClearTextOnly(overrides?.clearTextOnly ?? false);

    onProjectSlide(target, {
      visible: true,
      title: song.title,
      sectionLabel: section.label,
      text: section.lyrics,
      displayMode: overrides?.displayMode ?? displayMode,
      background: overrides?.background ?? background,
      fontSize: overrides?.fontSize ?? fontSize,
      clearTextOnly: overrides?.clearTextOnly ?? false,
    });
  };

  const handleStyleUpdate = (overrides: Partial<ProjectionSlide>) => {
    if (overrides.displayMode) setDisplayMode(overrides.displayMode);
    if (overrides.background) setBackground(overrides.background);
    if (overrides.fontSize) setFontSize(overrides.fontSize);
    if (typeof overrides.clearTextOnly === "boolean") setClearTextOnly(overrides.clearTextOnly);

    if (currentSong && currentSong.sections[activeSectionIdx]) {
      projectSection(currentSong, activeSectionIdx, overrides);
    }
  };

  const handleCreateSong = () => {
    if (!newTitle.trim() || !newRawLyrics.trim()) return;
    const blocks = newRawLyrics
      .split(/\n\s*\n/)
      .map((b) => b.trim())
      .filter(Boolean);

    const sections: SongSection[] = blocks.map((blk, i) => {
      const lines = blk.split("\n");
      const headerMatch = lines[0].match(/^\[(.+)\]$/);
      if (headerMatch) {
        return {
          id: `sec-${Date.now()}-${i}`,
          label: headerMatch[1],
          lyrics: lines.slice(1).join("\n").trim(),
        };
      }
      return {
        id: `sec-${Date.now()}-${i}`,
        label: `Slide ${i + 1}`,
        lyrics: blk,
      };
    });

    const created: WorshipSong = {
      id: `song-${Date.now()}`,
      title: newTitle.trim(),
      author: newAuthor.trim() || "Worship Team",
      sections,
    };

    const next = [created, ...songs];
    saveSongs(next);
    setSelectedSongId(created.id);
    setActiveSectionIdx(0);
    setAddingSong(false);
    setNewTitle("");
    setNewAuthor("");
  };

  const handleDeleteSong = (id: string) => {
    const next = songs.filter((s) => s.id !== id);
    saveSongs(next);
    if (selectedSongId === id) {
      setSelectedSongId(next[0]?.id ?? "");
      setActiveSectionIdx(0);
    }
  };

  const handleJumpChorus = () => {
    if (!currentSong) return;
    const idx = currentSong.sections.findIndex((s) =>
      s.label.toLowerCase().includes("chorus")
    );
    if (idx >= 0) projectSection(currentSong, idx);
  };

  return (
    <div className="rounded-xl border border-obsidian-700 bg-obsidian-900/95">
      {/* HEADER + VIDEOPSALM QUICK STAGE OPERATORS */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-obsidian-700/80 px-3 py-2">
        <div className="flex flex-wrap items-center gap-2">
          <Sparkles className="h-4 w-4 text-gold-400" />
          <span className="text-xs font-black uppercase tracking-wider text-zinc-200">
            Worship &amp; VideoPsalm Projection Suite
          </span>

          {/* Navigation Tabs */}
          <div className="flex items-center rounded-lg border border-obsidian-700 bg-obsidian-950 p-0.5">
            {(
              [
                { id: "songs", label: "Songs & Lyrics", icon: Music },
                { id: "agenda", label: "Service Agenda", icon: ListMusic },
                { id: "welcome", label: "Logo & Notices", icon: Tv },
              ] as const
            ).map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`flex items-center gap-1 rounded px-2.5 py-1 text-[10px] font-bold transition ${
                    tab === t.id
                      ? "bg-gold-500 text-obsidian-950"
                      : "text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  <Icon className="h-3 w-3" />
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Classic VideoPsalm Instant Stage Buttons */}
        <div className="flex flex-wrap items-center gap-1.5">
          {/* Output Target */}
          <div className="flex items-center rounded-lg border border-obsidian-700 bg-obsidian-950 p-0.5">
            {(["projector", "stream", "both"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTarget(t)}
                className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase transition ${
                  target === t
                    ? t === "stream"
                      ? "bg-red-600 text-white"
                      : t === "both"
                      ? "bg-emerald-600 text-white"
                      : "bg-gold-500 text-obsidian-950"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => handleStyleUpdate({ clearTextOnly: !clearTextOnly })}
            className={`flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[10px] font-bold uppercase transition ${
              clearTextOnly
                ? "border-amber-400 bg-amber-500/20 text-amber-300"
                : "border-obsidian-700 bg-obsidian-800 text-zinc-300 hover:text-white"
            }`}
            title="Clear lyrics text while keeping the worship background"
          >
            <Eraser className="h-3 w-3" />
            Clear Text
          </button>

          <button
            type="button"
            onClick={() => onToggleLogo(target, logoTitle, logoSubtitle)}
            className={`flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[10px] font-bold uppercase transition ${
              logoActive
                ? "border-gold-400 bg-gold-500 text-obsidian-950"
                : "border-obsidian-700 bg-obsidian-800 text-zinc-300 hover:text-gold-300"
            }`}
            title="Show Church Welcome / Logo screen"
          >
            <Tv className="h-3 w-3" />
            Logo
          </button>

          <button
            type="button"
            onClick={() => onToggleBlackout(target)}
            className={`flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[10px] font-bold uppercase transition ${
              blackoutActive
                ? "border-red-500 bg-red-600 text-white"
                : "border-obsidian-700 bg-obsidian-800 text-zinc-300 hover:border-red-500/50 hover:text-red-300"
            }`}
            title="Instant Black Screen"
          >
            <Moon className="h-3 w-3" />
            Black
          </button>

          <button
            type="button"
            onClick={onToggleFreeze}
            className={`flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[10px] font-bold uppercase transition ${
              frozenProjector
                ? "border-cyan-400 bg-cyan-500/25 text-cyan-200"
                : "border-obsidian-700 bg-obsidian-800 text-zinc-300 hover:text-cyan-300"
            }`}
            title="Freeze Projector output while browsing next slides"
          >
            {frozenProjector ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
            {frozenProjector ? "Unfreeze" : "Freeze"}
          </button>

          <button
            type="button"
            onClick={() => onClearProjection(target)}
            className="flex items-center gap-1 rounded-lg border border-obsidian-700 bg-obsidian-800 px-2.5 py-1 text-[10px] font-bold uppercase text-zinc-300 hover:border-red-500/50 hover:text-red-300"
            title="Reset / clear song & projection overlays"
          >
            <RotateCcw className="h-3 w-3" />
            Reset
          </button>
        </div>
      </div>

      {/* STYLE & BACKGROUND TOOLBAR + URGENT ALERT STRIP */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-obsidian-800 bg-obsidian-950/60 px-3 py-2">
        <div className="flex flex-wrap items-center gap-2">
          {/* Display Mode */}
          <div className="flex items-center gap-0.5 rounded-lg border border-obsidian-700 bg-obsidian-900 p-0.5">
            {(
              [
                { id: "fullscreen", label: "Full", icon: Maximize2 },
                { id: "half-screen", label: "Half", icon: Rows },
                { id: "lower-third", label: "Lower 3rd", icon: PanelBottom },
              ] as const
            ).map((m) => {
              const Icon = m.icon;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => handleStyleUpdate({ displayMode: m.id })}
                  className={`flex items-center gap-1 rounded px-2 py-1 text-[10px] font-bold transition ${
                    displayMode === m.id
                      ? "bg-gold-500 text-obsidian-950"
                      : "text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  <Icon className="h-3 w-3" />
                  {m.label}
                </button>
              );
            })}
          </div>

          {/* Worship Backgrounds */}
          <div className="flex items-center gap-1">
            <Palette className="h-3.5 w-3.5 text-zinc-500" />
            {BACKGROUND_OPTIONS.map((bg) => (
              <button
                key={bg.id}
                type="button"
                onClick={() => handleStyleUpdate({ background: bg.id })}
                className={`flex items-center gap-1 rounded-md border px-2 py-1 text-[10px] font-bold transition ${
                  background === bg.id
                    ? "border-gold-400 text-gold-300"
                    : "border-obsidian-700 text-zinc-400 hover:text-zinc-200"
                }`}
              >
                <span className={`h-2.5 w-2.5 rounded-full bg-gradient-to-br ${bg.swatch}`} />
                {bg.label}
              </button>
            ))}
          </div>

          {/* Font Size */}
          <div className="flex items-center gap-0.5 rounded-lg border border-obsidian-700 bg-obsidian-900 p-0.5">
            {(["md", "lg", "xl"] as const).map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => handleStyleUpdate({ fontSize: sz })}
                className={`rounded px-2 py-0.5 text-[10px] font-black uppercase ${
                  fontSize === sz ? "bg-zinc-200 text-black" : "text-zinc-400 hover:text-white"
                }`}
              >
                {sz}
              </button>
            ))}
          </div>
        </div>

        {/* VideoPsalm Urgent Alert Ticker (e.g. Nursery / Car plate) */}
        <div className="flex items-center gap-1.5">
          <BellRing className={`h-3.5 w-3.5 ${alertActive ? "animate-pulse text-amber-400" : "text-zinc-500"}`} />
          <input
            type="text"
            value={alertText}
            onChange={(e) => setAlertText(e.target.value)}
            placeholder="Nursery / Urgent Stage Alert..."
            className="w-52 rounded-md border border-obsidian-700 bg-obsidian-900 px-2 py-1 text-[11px] text-zinc-200 outline-none focus:border-amber-400"
          />
          <button
            type="button"
            onClick={() => onToggleAlert(target, alertText, !alertActive)}
            className={`rounded-md px-2.5 py-1 text-[10px] font-black uppercase transition ${
              alertActive
                ? "bg-amber-500 text-black hover:bg-amber-400"
                : "border border-obsidian-700 bg-obsidian-800 text-amber-300 hover:border-amber-400/60"
            }`}
          >
            {alertActive ? "Hide Alert" : "Send Alert"}
          </button>
        </div>
      </div>

      {/* BODY */}
      <div className="p-3">
        {tab === "songs" && (
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
            {/* LEFT: Song Library */}
            <div className="space-y-2 lg:col-span-4">
              <div className="flex gap-1.5">
                <div className="relative flex-1">
                  <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-zinc-500" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search song title or lyrics..."
                    className="w-full rounded-lg border border-obsidian-700 bg-obsidian-950 py-1.5 pl-8 pr-3 text-xs text-zinc-200 outline-none focus:border-gold-500"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setAddingSong((v) => !v)}
                  className="flex items-center gap-1 rounded-lg bg-gold-500 px-2.5 py-1.5 text-[11px] font-black uppercase text-obsidian-950 hover:bg-gold-400"
                >
                  <Plus className="h-3.5 w-3.5" /> New
                </button>
              </div>

              {addingSong ? (
                <div className="space-y-2 rounded-xl border border-gold-500/40 bg-obsidian-950 p-3">
                  <input
                    type="text"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="Song Title (e.g. Way Maker)"
                    className="w-full rounded border border-obsidian-700 bg-obsidian-900 px-2.5 py-1.5 text-xs text-zinc-100"
                  />
                  <input
                    type="text"
                    value={newAuthor}
                    onChange={(e) => setNewAuthor(e.target.value)}
                    placeholder="Artist / Author (optional)"
                    className="w-full rounded border border-obsidian-700 bg-obsidian-900 px-2.5 py-1.5 text-xs text-zinc-100"
                  />
                  <textarea
                    rows={5}
                    value={newRawLyrics}
                    onChange={(e) => setNewRawLyrics(e.target.value)}
                    placeholder="Separate slides with blank lines. Optional [Verse 1], [Chorus] headers."
                    className="w-full rounded border border-obsidian-700 bg-obsidian-900 p-2 text-xs text-zinc-100"
                  />
                  <div className="flex justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => setAddingSong(false)}
                      className="rounded border border-obsidian-700 px-3 py-1 text-xs text-zinc-300"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleCreateSong}
                      className="rounded bg-gold-500 px-3 py-1 text-xs font-black text-obsidian-950"
                    >
                      Save Song
                    </button>
                  </div>
                </div>
              ) : (
                <div className="max-h-56 space-y-1 overflow-y-auto pr-1">
                  {filteredSongs.map((s) => (
                    <div
                      key={s.id}
                      className={`flex items-center justify-between rounded-lg border px-2.5 py-2 transition ${
                        currentSong?.id === s.id
                          ? "border-gold-500 bg-gold-500/15"
                          : "border-obsidian-800 bg-obsidian-950 hover:border-obsidian-600"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedSongId(s.id);
                          setActiveSectionIdx(0);
                        }}
                        className="flex-1 text-left"
                      >
                        <p className="text-xs font-bold text-zinc-100">{s.title}</p>
                        <p className="text-[10px] text-zinc-400">
                          {s.author} • {s.sections.length} slides
                        </p>
                      </button>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            setAndPersistAgenda((prev) => [
                              ...prev,
                              { id: `ag-${Date.now()}`, type: "song", title: s.title, songId: s.id },
                            ])
                          }
                          className="rounded border border-obsidian-700 px-1.5 py-0.5 text-[9px] font-bold text-zinc-300 hover:border-gold-500 hover:text-gold-300"
                          title="Add to Service Agenda"
                        >
                          + Agenda
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteSong(s.id)}
                          className="rounded p-1 text-zinc-500 hover:text-red-400"
                          title="Delete song"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* RIGHT: Clickable Slide Tiles (VideoPsalm Cue Grid) */}
            <div className="space-y-2 lg:col-span-8">
              {currentSong ? (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-black uppercase tracking-wider text-gold-300">
                        {currentSong.title}
                      </p>
                      <p className="text-[10px] text-zinc-400">
                        Click any verse/chorus tile below to project immediately
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={activeSectionIdx <= 0}
                        onClick={() => projectSection(currentSong, activeSectionIdx - 1)}
                        className="flex items-center gap-1 rounded-lg border border-obsidian-700 bg-obsidian-800 px-2.5 py-1 text-[11px] font-bold text-zinc-200 hover:border-gold-500 disabled:opacity-40"
                      >
                        <ChevronLeft className="h-3.5 w-3.5" /> Prev
                      </button>
                      <button
                        type="button"
                        onClick={handleJumpChorus}
                        className="rounded-lg border border-gold-500/40 bg-gold-500/15 px-2.5 py-1 text-[11px] font-bold text-gold-300 hover:bg-gold-500/25"
                      >
                        Chorus
                      </button>
                      <button
                        type="button"
                        disabled={activeSectionIdx >= currentSong.sections.length - 1}
                        onClick={() => projectSection(currentSong, activeSectionIdx + 1)}
                        className="flex items-center gap-1 rounded-lg bg-gold-500 px-2.5 py-1 text-[11px] font-black text-obsidian-950 hover:bg-gold-400 disabled:opacity-40"
                      >
                        Next <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3">
                    {currentSong.sections.map((sec, idx) => {
                      const active = idx === activeSectionIdx;
                      return (
                        <button
                          key={sec.id}
                          type="button"
                          onClick={() => projectSection(currentSong, idx)}
                          className={`flex flex-col rounded-xl border p-3 text-left transition ${
                            active
                              ? "border-gold-500 bg-gold-500/15 shadow-lg"
                              : "border-obsidian-700 bg-obsidian-950 hover:border-gold-500/50"
                          }`}
                        >
                          <span className="mb-1 inline-block w-fit rounded bg-obsidian-800 px-2 py-0.5 text-[9px] font-black uppercase tracking-widest text-gold-400">
                            {sec.label}
                          </span>
                          <p className="whitespace-pre-line text-xs leading-relaxed text-zinc-100">
                            {sec.lyrics}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </>
              ) : (
                <p className="text-xs text-zinc-500">Add a song to get started.</p>
              )}
            </div>
          </div>
        )}

        {tab === "agenda" && (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {agenda.map((item, idx) => (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-xl border border-obsidian-700 bg-obsidian-950 p-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[9px] font-black uppercase tracking-widest text-gold-400">
                      #{idx + 1} • {item.type}
                    </span>
                    <p className="text-xs font-bold text-zinc-100">{item.title}</p>
                    {item.subtitle && (
                      <p className="text-[10px] text-zinc-400">{item.subtitle}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setAndPersistAgenda((p) => p.filter((a) => a.id !== item.id))}
                    className="text-zinc-500 hover:text-red-400"
                    title="Remove from agenda"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (item.type === "logo") {
                      onToggleLogo(target, logoTitle, item.subtitle || logoSubtitle);
                    } else if (item.type === "song" && item.songId) {
                      const s = songs.find((x) => x.id === item.songId);
                      if (s) {
                        setTab("songs");
                        projectSection(s, 0);
                      }
                    } else if (item.type === "announcement") {
                      onProjectSlide(target, {
                        visible: true,
                        title: item.title,
                        sectionLabel: "Announcement",
                        text: item.text || "",
                        displayMode,
                        background,
                        fontSize,
                      });
                    }
                  }}
                  className="mt-3 rounded-lg bg-gold-500 py-1.5 text-[11px] font-black uppercase text-obsidian-950 hover:bg-gold-400"
                >
                  Present Now
                </button>
              </div>
            ))}
          </div>
        )}

        {tab === "welcome" && (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div className="space-y-2 rounded-xl border border-obsidian-700 bg-obsidian-950 p-3">
              <p className="text-xs font-black uppercase tracking-wider text-gold-400">
                Church Welcome / Logo Standby Screen
              </p>
              <input
                type="text"
                value={logoTitle}
                onChange={(e) => setLogoTitle(e.target.value)}
                placeholder="Church / Event Title"
                className="w-full rounded border border-obsidian-700 bg-obsidian-900 px-2.5 py-1.5 text-xs text-zinc-100"
              />
              <input
                type="text"
                value={logoSubtitle}
                onChange={(e) => setLogoSubtitle(e.target.value)}
                placeholder="Subtitle / Theme"
                className="w-full rounded border border-obsidian-700 bg-obsidian-900 px-2.5 py-1.5 text-xs text-zinc-100"
              />
              <button
                type="button"
                onClick={() => onToggleLogo(target, logoTitle, logoSubtitle)}
                className={`w-full rounded-lg py-2 text-xs font-black uppercase ${
                  logoActive
                    ? "bg-red-600 text-white"
                    : "bg-gold-500 text-obsidian-950 hover:bg-gold-400"
                }`}
              >
                {logoActive ? "Hide Logo Screen" : "Project Welcome / Logo"}
              </button>
            </div>

            <div className="space-y-2 rounded-xl border border-obsidian-700 bg-obsidian-950 p-3">
              <p className="text-xs font-black uppercase tracking-wider text-gold-400">
                Quick Notice / Announcement Slide
              </p>
              <input
                type="text"
                value={announceTitle}
                onChange={(e) => setAnnounceTitle(e.target.value)}
                placeholder="Notice Heading"
                className="w-full rounded border border-obsidian-700 bg-obsidian-900 px-2.5 py-1.5 text-xs text-zinc-100"
              />
              <textarea
                rows={2}
                value={announceText}
                onChange={(e) => setAnnounceText(e.target.value)}
                placeholder="Announcement message..."
                className="w-full rounded border border-obsidian-700 bg-obsidian-900 p-2 text-xs text-zinc-100"
              />
              <button
                type="button"
                onClick={() =>
                  onProjectSlide(target, {
                    visible: true,
                    title: announceTitle,
                    sectionLabel: "Announcement",
                    text: announceText,
                    displayMode,
                    background,
                    fontSize,
                  })
                }
                className="w-full rounded-lg bg-emerald-600 py-2 text-xs font-black uppercase text-white hover:bg-emerald-500"
              >
                Project Announcement ({displayMode})
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
