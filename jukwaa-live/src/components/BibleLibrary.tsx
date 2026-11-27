import React, { useMemo, useState } from "react";
import {
  BookOpen,
  Search,
  Sparkles,
  Tv,
  X,
} from "lucide-react";
import { BibleDisplayMode, BibleSlide } from "../types/broadcast";

export interface BibleBook {
  name: string;
  testament: "OT" | "NT";
  chapters: number;
  category: "Law" | "History" | "Poetry" | "Prophets" | "Gospels" | "Epistles" | "Prophecy";
}

export const BIBLE_BOOKS: BibleBook[] = [
  // Old Testament
  { name: "Genesis", testament: "OT", chapters: 50, category: "Law" },
  { name: "Exodus", testament: "OT", chapters: 40, category: "Law" },
  { name: "Leviticus", testament: "OT", chapters: 27, category: "Law" },
  { name: "Numbers", testament: "OT", chapters: 36, category: "Law" },
  { name: "Deuteronomy", testament: "OT", chapters: 34, category: "Law" },
  { name: "Joshua", testament: "OT", chapters: 24, category: "History" },
  { name: "Judges", testament: "OT", chapters: 21, category: "History" },
  { name: "Ruth", testament: "OT", chapters: 4, category: "History" },
  { name: "1 Samuel", testament: "OT", chapters: 31, category: "History" },
  { name: "2 Samuel", testament: "OT", chapters: 24, category: "History" },
  { name: "1 Kings", testament: "OT", chapters: 22, category: "History" },
  { name: "2 Kings", testament: "OT", chapters: 25, category: "History" },
  { name: "1 Chronicles", testament: "OT", chapters: 29, category: "History" },
  { name: "2 Chronicles", testament: "OT", chapters: 36, category: "History" },
  { name: "Ezra", testament: "OT", chapters: 10, category: "History" },
  { name: "Nehemiah", testament: "OT", chapters: 13, category: "History" },
  { name: "Esther", testament: "OT", chapters: 10, category: "History" },
  { name: "Job", testament: "OT", chapters: 42, category: "Poetry" },
  { name: "Psalm", testament: "OT", chapters: 150, category: "Poetry" },
  { name: "Proverbs", testament: "OT", chapters: 31, category: "Poetry" },
  { name: "Ecclesiastes", testament: "OT", chapters: 12, category: "Poetry" },
  { name: "Song of Solomon", testament: "OT", chapters: 8, category: "Poetry" },
  { name: "Isaiah", testament: "OT", chapters: 66, category: "Prophets" },
  { name: "Jeremiah", testament: "OT", chapters: 52, category: "Prophets" },
  { name: "Lamentations", testament: "OT", chapters: 5, category: "Prophets" },
  { name: "Ezekiel", testament: "OT", chapters: 48, category: "Prophets" },
  { name: "Daniel", testament: "OT", chapters: 12, category: "Prophets" },
  { name: "Hosea", testament: "OT", chapters: 14, category: "Prophets" },
  { name: "Joel", testament: "OT", chapters: 3, category: "Prophets" },
  { name: "Amos", testament: "OT", chapters: 9, category: "Prophets" },
  { name: "Obadiah", testament: "OT", chapters: 1, category: "Prophets" },
  { name: "Jonah", testament: "OT", chapters: 4, category: "Prophets" },
  { name: "Micah", testament: "OT", chapters: 7, category: "Prophets" },
  { name: "Nahum", testament: "OT", chapters: 3, category: "Prophets" },
  { name: "Habakkuk", testament: "OT", chapters: 3, category: "Prophets" },
  { name: "Zephaniah", testament: "OT", chapters: 3, category: "Prophets" },
  { name: "Haggai", testament: "OT", chapters: 2, category: "Prophets" },
  { name: "Zechariah", testament: "OT", chapters: 14, category: "Prophets" },
  { name: "Malachi", testament: "OT", chapters: 4, category: "Prophets" },

  // New Testament
  { name: "Matthew", testament: "NT", chapters: 28, category: "Gospels" },
  { name: "Mark", testament: "NT", chapters: 16, category: "Gospels" },
  { name: "Luke", testament: "NT", chapters: 24, category: "Gospels" },
  { name: "John", testament: "NT", chapters: 21, category: "Gospels" },
  { name: "Acts", testament: "NT", chapters: 28, category: "History" },
  { name: "Romans", testament: "NT", chapters: 16, category: "Epistles" },
  { name: "1 Corinthians", testament: "NT", chapters: 16, category: "Epistles" },
  { name: "2 Corinthians", testament: "NT", chapters: 13, category: "Epistles" },
  { name: "Galatians", testament: "NT", chapters: 6, category: "Epistles" },
  { name: "Ephesians", testament: "NT", chapters: 6, category: "Epistles" },
  { name: "Philippians", testament: "NT", chapters: 4, category: "Epistles" },
  { name: "Colossians", testament: "NT", chapters: 4, category: "Epistles" },
  { name: "1 Thessalonians", testament: "NT", chapters: 5, category: "Epistles" },
  { name: "2 Thessalonians", testament: "NT", chapters: 3, category: "Epistles" },
  { name: "1 Timothy", testament: "NT", chapters: 6, category: "Epistles" },
  { name: "2 Timothy", testament: "NT", chapters: 4, category: "Epistles" },
  { name: "Titus", testament: "NT", chapters: 3, category: "Epistles" },
  { name: "Philemon", testament: "NT", chapters: 1, category: "Epistles" },
  { name: "Hebrews", testament: "NT", chapters: 13, category: "Epistles" },
  { name: "James", testament: "NT", chapters: 5, category: "Epistles" },
  { name: "1 Peter", testament: "NT", chapters: 5, category: "Epistles" },
  { name: "2 Peter", testament: "NT", chapters: 3, category: "Epistles" },
  { name: "1 John", testament: "NT", chapters: 5, category: "Epistles" },
  { name: "2 John", testament: "NT", chapters: 1, category: "Epistles" },
  { name: "3 John", testament: "NT", chapters: 1, category: "Epistles" },
  { name: "Jude", testament: "NT", chapters: 1, category: "Epistles" },
  { name: "Revelation", testament: "NT", chapters: 22, category: "Prophecy" },
];

export const POPULAR_SERMON_VERSES = [
  { ref: "John 3:16", version: "KJV", text: "For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life." },
  { ref: "Psalm 23:1", version: "KJV", text: "The LORD is my shepherd; I shall not want. He maketh me to lie down in green pastures: he leadeth me beside the still waters." },
  { ref: "Romans 8:28", version: "KJV", text: "And we know that all things work together for good to them that love God, to them who are the called according to his purpose." },
  { ref: "Philippians 4:13", version: "KJV", text: "I can do all things through Christ which strengtheneth me." },
  { ref: "Jeremiah 29:11", version: "KJV", text: "For I know the thoughts that I think toward you, saith the LORD, thoughts of peace, and not of evil, to give you an expected end." },
  { ref: "Isaiah 40:31", version: "KJV", text: "But they that wait upon the LORD shall renew their strength; they shall mount up with wings as eagles; they shall run, and not be weary; and they shall walk, and not faint." },
  { ref: "Proverbs 3:5-6", version: "KJV", text: "Trust in the LORD with all thine heart; and lean not unto thine own understanding. In all thy ways acknowledge him, and he shall direct thy paths." },
  { ref: "Matthew 6:33", version: "KJV", text: "But seek ye first the kingdom of God, and his righteousness; and all these things shall be added unto you." },
];

interface BibleLibraryProps {
  onApplyBible: (
    target: "projector" | "stream" | "both" | "clear",
    slide: BibleSlide
  ) => void;
  defaultTarget?: "projector" | "stream" | "both";
}

export const BibleLibrary: React.FC<BibleLibraryProps> = ({
  onApplyBible,
  defaultTarget = "projector",
}) => {
  const [selectedBook, setSelectedBook] = useState<BibleBook>(BIBLE_BOOKS.find((b) => b.name === "John") || BIBLE_BOOKS[0]);
  const [selectedChapter, setSelectedChapter] = useState<number>(3);
  const [selectedVerse, setSelectedVerse] = useState<number>(16);
  const [selectedVersion, setSelectedVersion] = useState<string>("KJV");
  const [displayMode, setDisplayMode] = useState<BibleDisplayMode>("fullscreen");
  const [target, setTarget] = useState<"projector" | "stream" | "both">(defaultTarget);
  const [searchQuery, setSearchQuery] = useState("");
  const [testamentFilter, setTestamentFilter] = useState<"ALL" | "OT" | "NT">("ALL");

  const [activeVerseText, setActiveVerseText] = useState<string>(
    "For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life."
  );
  const [isLoading, setIsLoading] = useState(false);
  const [isCurrentlyProjected, setIsCurrentlyProjected] = useState(false);

  // Quick online fetch / offline lookup
  const fetchVerse = async (book: string, chapter: number, verse: number, version: string) => {
    setIsLoading(true);
    const ref = `${book} ${chapter}:${verse}`;

    // Check offline preset
    const local = POPULAR_SERMON_VERSES.find(
      (v) => v.ref.toLowerCase() === ref.toLowerCase()
    );
    if (local) {
      setActiveVerseText(local.text);
      setIsLoading(false);
      return;
    }

    try {
      const translation = version.toLowerCase() === "kjv" ? "kjv" : version.toLowerCase();
      const res = await fetch(`https://bible-api.com/${encodeURIComponent(ref)}?translation=${translation}`);
      if (res.ok) {
        const data = await res.json();
        if (data.text) {
          setActiveVerseText(data.text.replace(/\n/g, " ").trim());
          setIsLoading(false);
          return;
        }
      }
    } catch {
      // ignore
    }

    // Fallback template
    setActiveVerseText(`[Scripture passage from ${ref} (${version})]`);
    setIsLoading(false);
  };

  const handleSelectBook = (book: BibleBook) => {
    setSelectedBook(book);
    setSelectedChapter(1);
    setSelectedVerse(1);
    fetchVerse(book.name, 1, 1, selectedVersion);
  };

  const handleSelectChapter = (ch: number) => {
    setSelectedChapter(ch);
    setSelectedVerse(1);
    fetchVerse(selectedBook.name, ch, 1, selectedVersion);
  };

  const handleSelectVerse = (v: number) => {
    setSelectedVerse(v);
    fetchVerse(selectedBook.name, selectedChapter, v, selectedVersion);
  };

  const handleProject = (tgt: "projector" | "stream" | "both") => {
    const slide: BibleSlide = {
      visible: true,
      reference: `${selectedBook.name} ${selectedChapter}:${selectedVerse}`,
      text: activeVerseText,
      version: selectedVersion,
      displayMode,
    };
    onApplyBible(tgt, slide);
    setIsCurrentlyProjected(true);
  };

  const handleClear = () => {
    onApplyBible(target, {
      visible: false,
      reference: "",
      text: "",
      version: "",
      displayMode,
    });
    setIsCurrentlyProjected(false);
  };

  const filteredBooks = useMemo(() => {
    return BIBLE_BOOKS.filter((b) => {
      const matchesTestament =
        testamentFilter === "ALL" || b.testament === testamentFilter;
      const matchesSearch = b.name.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesTestament && matchesSearch;
    });
  }, [searchQuery, testamentFilter]);

  return (
    <div className="rounded-xl border border-obsidian-700 bg-obsidian-900 overflow-hidden">
      {/* Top Banner */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-obsidian-800 bg-obsidian-950/70 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-gold-400" />
          <span className="text-xs font-black uppercase tracking-wider text-gold-400">
            Bible & Scripture Library
          </span>
          <span className="rounded-full bg-gold-500/15 px-2 py-0.5 text-[10px] font-bold text-gold-300">
            66 Books &bull; ProPresenter Dual Output
          </span>
        </div>

        {/* Output & Mode Selectors */}
        <div className="flex items-center gap-2">
          {/* Target */}
          <div className="flex items-center rounded-lg border border-obsidian-700 bg-obsidian-950 p-0.5 text-[10px] font-bold">
            {(["projector", "stream", "both"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTarget(t)}
                className={`px-2 py-1 rounded capitalize transition ${
                  target === t
                    ? "bg-gold-500 text-obsidian-950 font-black"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                {t === "both" ? "Dual (Both)" : t}
              </button>
            ))}
          </div>

          {/* Display Mode */}
          <select
            value={displayMode}
            onChange={(e) => setDisplayMode(e.target.value as BibleDisplayMode)}
            className="rounded border border-obsidian-700 bg-obsidian-800 px-2 py-1 text-xs text-zinc-200 focus:outline-none focus:border-gold-500"
          >
            <option value="fullscreen">Full Screen Projector</option>
            <option value="lower-third">Lower Third Overlay</option>
            <option value="half-screen">Split Half Screen</option>
          </select>

          {/* Version */}
          <select
            value={selectedVersion}
            onChange={(e) => {
              setSelectedVersion(e.target.value);
              fetchVerse(selectedBook.name, selectedChapter, selectedVerse, e.target.value);
            }}
            className="rounded border border-obsidian-700 bg-obsidian-800 px-2 py-1 text-xs text-gold-400 font-bold focus:outline-none focus:border-gold-500"
          >
            <option value="KJV">KJV</option>
            <option value="WEB">WEB</option>
            <option value="SUV">Swahili Union (SUV)</option>
          </select>
        </div>
      </div>

      {/* Main Bible Explorer Columns */}
      <div className="grid grid-cols-1 md:grid-cols-12 border-b border-obsidian-800 min-h-[380px]">
        {/* Column 1: Books List (4 cols) */}
        <div className="md:col-span-4 border-r border-obsidian-800 flex flex-col bg-obsidian-950/40">
          {/* Search & Filter */}
          <div className="p-2.5 border-b border-obsidian-800 space-y-2">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Find Book (e.g. John, Romans, Psalms)..."
                className="w-full bg-obsidian-900 border border-obsidian-700 rounded-lg pl-8 pr-2.5 py-1.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-gold-500"
              />
            </div>

            <div className="flex items-center gap-1">
              {(["ALL", "OT", "NT"] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setTestamentFilter(t)}
                  className={`flex-1 py-1 rounded text-[10px] font-bold uppercase transition ${
                    testamentFilter === t
                      ? "bg-gold-500 text-obsidian-950"
                      : "bg-obsidian-850 text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  {t === "ALL" ? "All 66" : t === "OT" ? "Old Test. (39)" : "New Test. (27)"}
                </button>
              ))}
            </div>
          </div>

          {/* Scrollable Books List */}
          <div className="flex-1 overflow-y-auto max-h-[320px] divide-y divide-obsidian-800/40">
            {filteredBooks.map((book) => (
              <button
                key={book.name}
                onClick={() => handleSelectBook(book)}
                className={`w-full flex items-center justify-between px-3 py-2 text-left transition ${
                  selectedBook.name === book.name
                    ? "bg-gold-500/15 border-l-4 border-gold-500 text-gold-300 font-bold"
                    : "text-zinc-300 hover:bg-obsidian-800/50"
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="text-[10px] px-1 rounded bg-obsidian-800 text-zinc-400 font-mono">
                    {book.testament}
                  </span>
                  <span className="text-xs">{book.name}</span>
                </div>
                <span className="text-[10px] text-zinc-500">{book.chapters} chs</span>
              </button>
            ))}
          </div>
        </div>

        {/* Column 2: Chapter & Verse Selector (3 cols) */}
        <div className="md:col-span-3 border-r border-obsidian-800 p-3 flex flex-col bg-obsidian-950/20 space-y-3">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5 flex justify-between">
              <span>Chapter</span>
              <span className="text-gold-400">{selectedBook.name}</span>
            </div>
            <div className="grid grid-cols-5 gap-1 max-h-[140px] overflow-y-auto p-1 bg-obsidian-950 rounded-lg border border-obsidian-800">
              {Array.from({ length: selectedBook.chapters }, (_, i) => i + 1).map((ch) => (
                <button
                  key={ch}
                  onClick={() => handleSelectChapter(ch)}
                  className={`py-1 text-xs font-bold rounded transition ${
                    selectedChapter === ch
                      ? "bg-gold-500 text-obsidian-950 font-black shadow"
                      : "bg-obsidian-900 text-zinc-300 hover:bg-obsidian-800"
                  }`}
                >
                  {ch}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5 flex justify-between">
              <span>Verse</span>
              <span className="text-zinc-500">Ch. {selectedChapter}</span>
            </div>
            <div className="grid grid-cols-5 gap-1 max-h-[140px] overflow-y-auto p-1 bg-obsidian-950 rounded-lg border border-obsidian-800">
              {Array.from({ length: 40 }, (_, i) => i + 1).map((v) => (
                <button
                  key={v}
                  onClick={() => handleSelectVerse(v)}
                  className={`py-1 text-xs font-bold rounded transition ${
                    selectedVerse === v
                      ? "bg-emerald-500 text-obsidian-950 font-black shadow"
                      : "bg-obsidian-900 text-zinc-300 hover:bg-obsidian-800"
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Column 3: Live Verse Presentation Screen (5 cols) */}
        <div className="md:col-span-5 p-4 flex flex-col justify-between bg-obsidian-900">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-black text-gold-300">
                  {selectedBook.name} {selectedChapter}:{selectedVerse}
                </span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-gold-500/20 text-gold-400 font-bold border border-gold-500/30">
                  {selectedVersion}
                </span>
              </div>
              {isLoading && (
                <span className="text-[11px] text-zinc-400 animate-pulse">Loading scripture...</span>
              )}
            </div>

            {/* Simulated Projector Slide Preview */}
            <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-gradient-to-br from-obsidian-950 via-obsidian-900 to-black border-2 border-gold-500/40 p-5 flex flex-col justify-between shadow-2xl">
              <div className="text-right">
                <span className="text-[10px] font-black uppercase tracking-widest text-gold-400/80">
                  PROJECTION SCREEN PREVIEW
                </span>
              </div>

              <div className="my-auto text-center px-2">
                <p className="text-sm sm:text-base font-serif italic text-zinc-100 leading-relaxed drop-shadow-md">
                  &ldquo;{activeVerseText}&rdquo;
                </p>
                <div className="mt-2 text-xs font-bold uppercase tracking-wider text-gold-400">
                  — {selectedBook.name} {selectedChapter}:{selectedVerse} ({selectedVersion})
                </div>
              </div>

              <div className="flex justify-between items-center text-[9px] text-zinc-500 uppercase tracking-wider">
                <span>Output: {target}</span>
                <span>Mode: {displayMode}</span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-3 flex items-center gap-2">
            <button
              onClick={() => handleProject(target)}
              className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-gold-500 text-obsidian-950 font-black text-xs uppercase shadow-lg shadow-gold-500/20 hover:bg-gold-400 transition active:scale-95"
            >
              <Tv className="h-4 w-4" />
              <span>Project Scripture ({target})</span>
            </button>

            {isCurrentlyProjected && (
              <button
                onClick={handleClear}
                className="px-3 py-2.5 rounded-xl bg-red-600 text-white font-bold text-xs uppercase hover:bg-red-500 transition"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Quick Sermon Presets Row */}
      <div className="p-3 bg-obsidian-950/80 border-t border-obsidian-800">
        <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-2 flex items-center gap-1">
          <Sparkles className="h-3 w-3 text-gold-400" />
          <span>Quick Preaching & Sermon Verses:</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {POPULAR_SERMON_VERSES.map((pv) => (
            <button
              key={pv.ref}
              onClick={() => {
                const parts = pv.ref.split(" ");
                const book = parts.slice(0, -1).join(" ");
                const [ch, vs] = (parts[parts.length - 1] || "1:1").split(":");
                const found = BIBLE_BOOKS.find((b) => b.name.toLowerCase() === book.toLowerCase());
                if (found) setSelectedBook(found);
                setSelectedChapter(Number(ch) || 1);
                setSelectedVerse(Number(vs?.split("-")[0]) || 1);
                setActiveVerseText(pv.text);
              }}
              className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-obsidian-800 border border-obsidian-700 text-zinc-300 hover:border-gold-500/50 hover:text-gold-300 transition"
            >
              {pv.ref}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
