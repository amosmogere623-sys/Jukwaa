import React, { useMemo, useState } from "react";
import {
  BookOpen,
  Check,
  Download,
  Edit3,
  ListMusic,
  Music,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { WorshipSong, SongSection } from "./ProjectionSuitePanel";
import { ProjectionSlideTheme, BibleDisplayMode } from "../types/broadcast";

// ── Default seed library ─────────────────────────────────────────────────────
const SEED_SONGS: WorshipSong[] = [
  {
    id: "seed-1",
    title: "Amazing Grace",
    author: "John Newton",
    sections: [
      { id: "s1-v1", label: "Verse 1", lyrics: "Amazing grace! How sweet the sound\nThat saved a wretch like me!\nI once was lost, but now am found;\nWas blind, but now I see." },
      { id: "s1-v2", label: "Verse 2", lyrics: "'Twas grace that taught my heart to fear,\nAnd grace my fears relieved;\nHow precious did that grace appear\nThe hour I first believed." },
      { id: "s1-v3", label: "Verse 3", lyrics: "Through many dangers, toils and snares,\nI have already come;\n'Tis grace hath brought me safe thus far,\nAnd grace will lead me home." },
      { id: "s1-v4", label: "Verse 4", lyrics: "When we've been there ten thousand years,\nBright shining as the sun,\nWe've no less days to sing God's praise\nThan when we'd first begun." },
    ],
  },
  {
    id: "seed-2",
    title: "What a Beautiful Name",
    author: "Hillsong Worship",
    sections: [
      { id: "s2-v1", label: "Verse 1", lyrics: "You were the Word at the beginning\nOne with God the Lord Most High\nYour hidden glory in creation\nNow revealed in You our Christ" },
      { id: "s2-ch", label: "Chorus", lyrics: "What a beautiful Name it is\nWhat a beautiful Name it is\nThe Name of Jesus Christ my King\nWhat a beautiful Name it is\nNothing compares to this\nWhat a beautiful Name it is\nThe Name of Jesus" },
      { id: "s2-v2", label: "Verse 2", lyrics: "You didn't want heaven without us\nSo Jesus, You brought heaven down\nMy sin was great, Your love was greater\nWhat could separate us now" },
      { id: "s2-br", label: "Bridge", lyrics: "Death could not hold You\nThe veil tore before You\nYou silenced the boast of sin and grave\nThe heavens are roaring\nThe praise of Your glory\nFor You are raised to life again" },
    ],
  },
  {
    id: "seed-3",
    title: "Great Are You Lord",
    author: "All Sons & Daughters",
    sections: [
      { id: "s3-v1", label: "Verse", lyrics: "You give life, You are love\nYou bring light to the darkness\nYou give hope, You restore\nEvery heart that is broken\nAnd great are You Lord" },
      { id: "s3-ch", label: "Chorus", lyrics: "It's Your breath in our lungs\nSo we pour out our praise\nWe pour out our praise\nIt's Your breath in our lungs\nSo we pour out our praise to You only" },
      { id: "s3-br", label: "Bridge", lyrics: "All the earth will shout Your praise\nOur hearts will cry, these bones will sing\nGreat are You Lord" },
    ],
  },
  {
    id: "seed-4",
    title: "10,000 Reasons (Bless the Lord)",
    author: "Matt Redman",
    sections: [
      { id: "s4-ch", label: "Chorus", lyrics: "Bless the Lord, O my soul\nO my soul\nWorship His holy name\nSing like never before\nO my soul\nI'll worship Your holy name" },
      { id: "s4-v1", label: "Verse 1", lyrics: "The sun comes up, it's a new day dawning\nIt's time to sing Your song again\nWhatever may pass and whatever lies before me\nLet me be singing when the evening comes" },
      { id: "s4-v2", label: "Verse 2", lyrics: "You're rich in love and You're slow to anger\nYour name is great and Your heart is kind\nFor all Your goodness I will keep on singing\nTen thousand reasons for my heart to find" },
      { id: "s4-v3", label: "Verse 3", lyrics: "And on that day when my strength is failing\nThe end draws near and my time has come\nStill my soul will sing Your praise unending\nTen thousand years and then forevermore" },
    ],
  },
  {
    id: "seed-5",
    title: "Way Maker",
    author: "Sinach",
    sections: [
      { id: "s5-v", label: "Verse", lyrics: "You are here, moving in our midst\nI worship You, I worship You\nYou are here, working in this place\nI worship You, I worship You" },
      { id: "s5-ch", label: "Chorus", lyrics: "Way maker, Miracle worker, Promise keeper\nLight in the darkness\nMy God, that is who You are" },
      { id: "s5-br", label: "Bridge", lyrics: "Even when I don't see it, You're working\nEven when I don't feel it, You're working\nYou never stop, You never stop working\nYou never stop, You never stop working" },
    ],
  },
  {
    id: "seed-6",
    title: "Goodness of God",
    author: "Bethel Music",
    sections: [
      { id: "s6-v1", label: "Verse 1", lyrics: "I love You Lord\nOh Your mercy never fails me\nAll my days, I've been held in Your hands\nFrom the moment that I wake up\nUntil I lay my head\nI will sing of the goodness of God" },
      { id: "s6-ch", label: "Chorus", lyrics: "All my life You have been faithful\nAll my life You have been so, so good\nWith every breath that I am able\nI will sing of the goodness of God" },
      { id: "s6-br", label: "Bridge", lyrics: "Your goodness is running after, it's running after me\nYour goodness is running after, it's running after me\nWith my life laid down, surrendered now\nI give You everything\nYour goodness is running after, it's running after me" },
    ],
  },
];

const STORAGE_KEY = "jukwaa-videopsalm-songs";

function loadSongs(): WorshipSong[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as WorshipSong[];
      if (parsed.length > 0) return parsed;
    }
  } catch {}
  // First run — seed with defaults
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_SONGS)); } catch {}
  return SEED_SONGS;
}

function saveSongs(songs: WorshipSong[]) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(songs)); } catch {}
}

interface LyricsLibraryProps {
  target: "projector" | "stream" | "both";
  background: ProjectionSlideTheme;
  displayMode: BibleDisplayMode;
  fontSize: "md" | "lg" | "xl";
  onProjectSlide: (
    target: "projector" | "stream" | "both",
    slide: {
      visible: boolean;
      title?: string;
      sectionLabel?: string;
      text: string;
      displayMode: BibleDisplayMode;
      background: ProjectionSlideTheme;
      fontSize?: "md" | "lg" | "xl";
    }
  ) => void;
  onClearProjection: (target: "projector" | "stream" | "both") => void;
}

export const LyricsLibrary: React.FC<LyricsLibraryProps> = ({
  target,
  background,
  displayMode,
  fontSize,
  onProjectSlide,
  onClearProjection,
}) => {
  const [songs, setSongs] = useState<WorshipSong[]>(loadSongs);
  const [selectedId, setSelectedId] = useState<string>(songs[0]?.id ?? "");
  const [activeSectionIdx, setActiveSectionIdx] = useState(0);
  const [search, setSearch] = useState("");
  const [view, setView] = useState<"library" | "edit" | "add">("library");

  // Add / Edit form
  const [editSong, setEditSong] = useState<WorshipSong | null>(null);
  const [formTitle, setFormTitle] = useState("");
  const [formAuthor, setFormAuthor] = useState("");
  const [formRaw, setFormRaw] = useState(
    "[Verse 1]\nLine one\nLine two\n\n[Chorus]\nChorus line one\nChorus line two"
  );

  const updateSongs = (next: WorshipSong[]) => { setSongs(next); saveSongs(next); };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return songs;
    return songs.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.author.toLowerCase().includes(q) ||
        s.sections.some((sec) => sec.lyrics.toLowerCase().includes(q))
    );
  }, [songs, search]);

  const selectedSong = songs.find((s) => s.id === selectedId) ?? null;

  // ── Parse raw lyrics into sections ──────────────────────────────────────
  const parseRaw = (raw: string, title: string, author: string): WorshipSong => {
    const blocks = raw.split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
    const sections: SongSection[] = blocks.map((blk, i) => {
      const lines = blk.split("\n");
      const headerMatch = lines[0].match(/^\[(.+)\]$/);
      if (headerMatch) {
        return { id: `sec-${Date.now()}-${i}`, label: headerMatch[1], lyrics: lines.slice(1).join("\n").trim() };
      }
      return { id: `sec-${Date.now()}-${i}`, label: `Slide ${i + 1}`, lyrics: blk };
    });
    return { id: `song-${Date.now()}`, title: title.trim(), author: author.trim() || "Worship Team", sections };
  };

  const handleSave = () => {
    if (!formTitle.trim() || !formRaw.trim()) return;
    if (editSong) {
      const updated = parseRaw(formRaw, formTitle, formAuthor);
      updated.id = editSong.id;
      updateSongs(songs.map((s) => (s.id === editSong.id ? updated : s)));
    } else {
      const created = parseRaw(formRaw, formTitle, formAuthor);
      const next = [created, ...songs];
      updateSongs(next);
      setSelectedId(created.id);
    }
    setView("library");
    setEditSong(null);
  };

  const handleDelete = (id: string) => {
    if (!confirm("Delete this song from the library?")) return;
    updateSongs(songs.filter((s) => s.id !== id));
    if (selectedId === id) setSelectedId(songs.find((s) => s.id !== id)?.id ?? "");
  };

  const openEdit = (song: WorshipSong) => {
    setEditSong(song);
    setFormTitle(song.title);
    setFormAuthor(song.author);
    setFormRaw(
      song.sections
        .map((sec) => `[${sec.label}]\n${sec.lyrics}`)
        .join("\n\n")
    );
    setView("edit");
  };

  const openAdd = () => {
    setEditSong(null);
    setFormTitle("");
    setFormAuthor("");
    setFormRaw("[Verse 1]\nLine one\nLine two\n\n[Chorus]\nChorus line one\nChorus line two");
    setView("add");
  };

  const projectSection = (song: WorshipSong, idx: number) => {
    const sec = song.sections[idx];
    if (!sec) return;
    setActiveSectionIdx(idx);
    onProjectSlide(target, {
      visible: true,
      title: song.title,
      sectionLabel: sec.label,
      text: sec.lyrics,
      displayMode,
      background,
      fontSize,
    });
  };

  // ── Export / Import ──────────────────────────────────────────────────────
  const handleExport = () => {
    const json = JSON.stringify(songs, null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "jukwaa-lyrics-library.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const imported = JSON.parse(ev.target?.result as string) as WorshipSong[];
        if (Array.isArray(imported)) {
          const merged = [...songs, ...imported.filter((s) => !songs.find((x) => x.id === s.id))];
          updateSongs(merged);
        }
      } catch { alert("Invalid lyrics file."); }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  // ── Render ───────────────────────────────────────────────────────────────
  return (
    <div className="rounded-xl border border-obsidian-700 bg-obsidian-900 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 border-b border-obsidian-800 bg-obsidian-950/60 px-3 py-2">
        <div className="flex items-center gap-2">
          <ListMusic className="h-4 w-4 text-gold-400" />
          <span className="text-xs font-black uppercase tracking-wider text-gold-400">
            Lyrics Library
          </span>
          <span className="rounded-full bg-gold-500/15 px-1.5 py-0.5 text-[10px] font-bold text-gold-300">
            {songs.length} songs
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <label
            title="Import JSON library"
            className="flex cursor-pointer items-center gap-1 rounded-md border border-obsidian-700 bg-obsidian-800 px-2 py-1 text-[10px] font-bold text-zinc-300 hover:border-gold-500/50 hover:text-gold-300 transition"
          >
            <Upload className="h-3 w-3" /> Import
            <input type="file" accept=".json" className="hidden" onChange={handleImport} />
          </label>

          <button
            onClick={handleExport}
            className="flex items-center gap-1 rounded-md border border-obsidian-700 bg-obsidian-800 px-2 py-1 text-[10px] font-bold text-zinc-300 hover:border-gold-500/50 hover:text-gold-300 transition"
          >
            <Download className="h-3 w-3" /> Export
          </button>

          <button
            onClick={openAdd}
            className="flex items-center gap-1 rounded-md bg-gold-500 px-2.5 py-1 text-[10px] font-black uppercase text-obsidian-950 hover:bg-gold-400 transition"
          >
            <Plus className="h-3 w-3" /> Add Song
          </button>
        </div>
      </div>

      {/* Add / Edit Form */}
      {(view === "add" || view === "edit") && (
        <div className="p-3 space-y-2 border-b border-obsidian-800 bg-obsidian-950/40">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-zinc-200">
              {view === "edit" ? "Edit Song" : "Add New Song"}
            </span>
            <button onClick={() => setView("library")} className="text-zinc-400 hover:text-zinc-200">
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              value={formTitle}
              onChange={(e) => setFormTitle(e.target.value)}
              placeholder="Song Title *"
              className="rounded border border-obsidian-700 bg-obsidian-900 px-2.5 py-1.5 text-xs text-zinc-100 focus:outline-none focus:border-gold-500"
            />
            <input
              type="text"
              value={formAuthor}
              onChange={(e) => setFormAuthor(e.target.value)}
              placeholder="Artist / Author"
              className="rounded border border-obsidian-700 bg-obsidian-900 px-2.5 py-1.5 text-xs text-zinc-100 focus:outline-none focus:border-gold-500"
            />
          </div>
          <textarea
            rows={8}
            value={formRaw}
            onChange={(e) => setFormRaw(e.target.value)}
            className="w-full rounded border border-obsidian-700 bg-obsidian-900 p-2.5 font-mono text-[11px] text-zinc-100 focus:outline-none focus:border-gold-500 resize-y"
            placeholder="[Verse 1]&#10;Line one&#10;Line two&#10;&#10;[Chorus]&#10;Chorus line one&#10;Chorus line two"
          />
          <div className="flex items-start gap-2 rounded-lg bg-obsidian-800/60 p-2 text-[11px] text-zinc-400">
            <BookOpen className="h-3.5 w-3.5 mt-0.5 text-gold-400 flex-shrink-0" />
            <span>Use <strong className="text-zinc-300">[Section Name]</strong> headers on their own line to split into separate projection slides. Leave a blank line between sections.</span>
          </div>
          <div className="flex items-center justify-end gap-2">
            <button onClick={() => setView("library")} className="px-3 py-1.5 rounded text-xs text-zinc-400 hover:bg-obsidian-800">Cancel</button>
            <button
              onClick={handleSave}
              disabled={!formTitle.trim() || !formRaw.trim()}
              className="flex items-center gap-1 px-4 py-1.5 rounded-lg bg-gold-500 text-obsidian-950 font-bold text-xs hover:bg-gold-400 disabled:opacity-40 transition"
            >
              <Check className="h-3.5 w-3.5" />
              {view === "edit" ? "Save Changes" : "Add to Library"}
            </button>
          </div>
        </div>
      )}

      {/* Library + Section Projector */}
      {view === "library" && (
        <div className="flex h-[380px]">
          {/* Song List */}
          <div className="flex w-56 flex-shrink-0 flex-col border-r border-obsidian-800">
            <div className="p-2 border-b border-obsidian-800">
              <div className="relative">
                <Search className="absolute left-2 top-1/2 h-3 w-3 -translate-y-1/2 text-zinc-500" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search songs..."
                  className="w-full rounded bg-obsidian-950 pl-6 pr-2 py-1 text-[11px] text-zinc-100 border border-obsidian-700 focus:outline-none focus:border-gold-500"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto">
              {filtered.map((song) => (
                <div
                  key={song.id}
                  onClick={() => { setSelectedId(song.id); setActiveSectionIdx(0); }}
                  className={`group flex items-center justify-between gap-1 px-2.5 py-2 cursor-pointer border-b border-obsidian-800/50 transition ${
                    selectedId === song.id
                      ? "bg-gold-500/15 border-l-2 border-l-gold-500"
                      : "hover:bg-obsidian-800/40"
                  }`}
                >
                  <div className="min-w-0">
                    <p className="truncate text-[11px] font-bold text-zinc-200">{song.title}</p>
                    <p className="truncate text-[10px] text-zinc-500">{song.author}</p>
                  </div>
                  <div className="flex flex-shrink-0 items-center gap-0.5 opacity-0 group-hover:opacity-100 transition">
                    <button
                      onClick={(e) => { e.stopPropagation(); openEdit(song); }}
                      className="p-1 text-zinc-400 hover:text-gold-300"
                      title="Edit"
                    >
                      <Edit3 className="h-3 w-3" />
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); handleDelete(song.id); }}
                      className="p-1 text-zinc-400 hover:text-red-400"
                      title="Delete"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              ))}
              {filtered.length === 0 && (
                <div className="p-4 text-center text-[11px] text-zinc-500">No songs match</div>
              )}
            </div>
          </div>

          {/* Section Projector */}
          <div className="flex flex-1 flex-col min-w-0">
            {selectedSong ? (
              <>
                <div className="flex items-center justify-between gap-2 border-b border-obsidian-800 bg-obsidian-950/40 px-3 py-2">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-zinc-100">{selectedSong.title}</p>
                    <p className="truncate text-[10px] text-zinc-400">{selectedSong.author} • {selectedSong.sections.length} slides</p>
                  </div>
                  <button
                    onClick={() => onClearProjection(target)}
                    className="flex items-center gap-1 rounded border border-red-500/40 bg-red-950/30 px-2 py-1 text-[10px] font-bold text-red-300 hover:bg-red-600/25 transition"
                  >
                    Clear Screen
                  </button>
                </div>
                <div className="flex-1 overflow-y-auto p-2 space-y-1.5">
                  {selectedSong.sections.map((sec, idx) => (
                    <button
                      key={sec.id}
                      onClick={() => projectSection(selectedSong, idx)}
                      className={`w-full text-left rounded-lg p-2.5 border transition ${
                        activeSectionIdx === idx
                          ? "border-gold-500 bg-gold-500/10 shadow-md shadow-gold-500/10"
                          : "border-obsidian-700 bg-obsidian-950/60 hover:border-obsidian-600 hover:bg-obsidian-800/40"
                      }`}
                    >
                      <div className="mb-1 flex items-center gap-1.5">
                        <span className={`rounded px-1.5 py-0.5 text-[9px] font-black uppercase ${
                          activeSectionIdx === idx ? "bg-gold-500 text-obsidian-950" : "bg-obsidian-700 text-zinc-400"
                        }`}>
                          {sec.label}
                        </span>
                        {activeSectionIdx === idx && (
                          <span className="text-[9px] text-gold-400 font-bold animate-pulse">● LIVE</span>
                        )}
                      </div>
                      <p className="whitespace-pre-line text-[11px] leading-relaxed text-zinc-300 line-clamp-3">
                        {sec.lyrics}
                      </p>
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center gap-2 text-zinc-500">
                <Music className="h-10 w-10" />
                <p className="text-xs">Select a song to project its lyrics</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
