import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  BookOpen,
  Brain,
  Check,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Maximize2,
  Mic,
  MicOff,
  Monitor,
  PanelBottom,
  RefreshCw,
  RotateCcw,
  Rows,
  Search,
  Send,
  Sparkles,
  Square,
  X,
} from "lucide-react";
import { BibleDisplayMode, BibleSlide } from "../types/broadcast";
import { VideoFeed } from "./VideoFeed";

/* ─── Offline Bible lookup ─────────────────────────────────── */
const KJV_SNIPPETS: Record<string, { text: string; ref: string }> = {
  "john 3:16":    { ref: "John 3:16",   text: "For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life." },
  "john 3:17":    { ref: "John 3:17",   text: "For God sent not his Son into the world to condemn the world; but that the world through him might be saved." },
  "john 14:6":    { ref: "John 14:6",   text: "Jesus saith unto him, I am the way, the truth, and the life: no man cometh unto the Father, but by me." },
  "john 1:1":     { ref: "John 1:1",    text: "In the beginning was the Word, and the Word was with God, and the Word was God." },
  "psalm 23:1":   { ref: "Psalm 23:1",  text: "The LORD is my shepherd; I shall not want." },
  "psalm 23:2":   { ref: "Psalm 23:2",  text: "He maketh me to lie down in green pastures: he leadeth me beside the still waters." },
  "psalm 23:3":   { ref: "Psalm 23:3",  text: "He restoreth my soul: he leadeth me in the paths of righteousness for his name's sake." },
  "psalm 23:4":   { ref: "Psalm 23:4",  text: "Yea, though I walk through the valley of the shadow of death, I will fear no evil: for thou art with me." },
  "psalm 91:1":   { ref: "Psalm 91:1",  text: "He that dwelleth in the secret place of the most High shall abide under the shadow of the Almighty." },
  "psalm 119:105":{ ref: "Psalm 119:105",text: "Thy word is a lamp unto my feet, and a light unto my path." },
  "romans 8:28":  { ref: "Romans 8:28", text: "And we know that all things work together for good to them that love God, to them who are the called according to his purpose." },
  "romans 10:9":  { ref: "Romans 10:9", text: "That if thou shalt confess with thy mouth the Lord Jesus, and shalt believe in thine heart that God hath raised him from the dead, thou shalt be saved." },
  "isaiah 41:10": { ref: "Isaiah 41:10",text: "Fear thou not; for I am with thee: be not dismayed; for I am thy God: I will strengthen thee; yea, I will help thee." },
  "isaiah 40:31": { ref: "Isaiah 40:31",text: "But they that wait upon the LORD shall renew their strength; they shall mount up with wings as eagles." },
  "philippians 4:13": { ref: "Philippians 4:13", text: "I can do all things through Christ which strengtheneth me." },
  "philippians 4:6":  { ref: "Philippians 4:6",  text: "Be careful for nothing; but in every thing by prayer and supplication with thanksgiving let your requests be made known unto God." },
  "proverbs 3:5": { ref: "Proverbs 3:5",text: "Trust in the LORD with all thine heart; and lean not unto thine own understanding." },
  "proverbs 3:6": { ref: "Proverbs 3:6",text: "In all thy ways acknowledge him, and he shall direct thy paths." },
  "matthew 6:33": { ref: "Matthew 6:33",text: "But seek ye first the kingdom of God, and his righteousness; and all these things shall be added unto you." },
  "matthew 5:16": { ref: "Matthew 5:16",text: "Let your light so shine before men, that they may see your good works, and glorify your Father which is in heaven." },
  "matthew 28:19":{ ref: "Matthew 28:19",text: "Go ye therefore, and teach all nations, baptizing them in the name of the Father, and of the Son, and of the Holy Ghost." },
  "jeremiah 29:11":{ ref: "Jeremiah 29:11", text: "For I know the thoughts that I think toward you, saith the LORD, thoughts of peace, and not of evil, to give you an expected end." },
  "genesis 1:1":  { ref: "Genesis 1:1", text: "In the beginning God created the heaven and the earth." },
  "2 timothy 1:7":{ ref: "2 Timothy 1:7", text: "For God hath not given us the spirit of fear; but of power, and of love, and of a sound mind." },
  "joshua 1:9":   { ref: "Joshua 1:9",  text: "Have not I commanded thee? Be strong and of a good courage; be not afraid, neither be thou dismayed: for the LORD thy God is with thee whithersoever thou goest." },
  "hebrews 11:1": { ref: "Hebrews 11:1",text: "Now faith is the substance of things hoped for, the evidence of things not seen." },
  "1 corinthians 13:4": { ref: "1 Corinthians 13:4", text: "Charity suffereth long, and is kind; charity envieth not; charity vaunteth not itself, is not puffed up." },
  "revelation 21:4": { ref: "Revelation 21:4", text: "And God shall wipe away all tears from their eyes; and there shall be no more death, neither sorrow, nor crying." },
};

const CANONICAL_BOOKS = new Set([
  "genesis","exodus","leviticus","numbers","deuteronomy","joshua","judges","ruth",
  "1 samuel","2 samuel","1 kings","2 kings","1 chronicles","2 chronicles","ezra",
  "nehemiah","esther","job","psalm","psalms","proverbs","ecclesiastes","song of solomon",
  "isaiah","jeremiah","lamentations","ezekiel","daniel","hosea","joel","amos","obadiah",
  "jonah","micah","nahum","habakkuk","zephaniah","haggai","zechariah","malachi",
  "matthew","mark","luke","john","acts","romans","1 corinthians","2 corinthians",
  "galatians","ephesians","philippians","colossians","1 thessalonians","2 thessalonians",
  "1 timothy","2 timothy","titus","philemon","hebrews","james","1 peter","2 peter",
  "1 john","2 john","3 john","jude","revelation",
]);

const BOOK_ALIASES: Record<string, string> = {
  "1 sam": "1 samuel", "2 sam": "2 samuel", "1 kgs": "1 kings", "2 kgs": "2 kings",
  "1 chr": "1 chronicles", "2 chr": "2 chronicles",
  "1 cor": "1 corinthians", "2 cor": "2 corinthians",
  "1 tim": "1 timothy", "2 tim": "2 timothy",
  "1 thes": "1 thessalonians", "2 thes": "2 thessalonians",
  "1 thess": "1 thessalonians", "2 thess": "2 thessalonians",
  "1 pet": "1 peter", "2 pet": "2 peter",
  "1 jn": "1 john", "2 jn": "2 john", "3 jn": "3 john",
  "1 john": "1 john", "2 john": "2 john", "3 john": "3 john",
  "rev": "revelation", "revelations": "revelation",
  "gen": "genesis", "ex": "exodus", "lev": "leviticus", "num": "numbers", "deut": "deuteronomy",
  "josh": "joshua", "judg": "judges", "neh": "nehemiah", "esth": "esther",
  "psa": "psalm", "ps": "psalm", "psalms": "psalm",
  "prov": "proverbs", "eccl": "ecclesiastes",
  "isa": "isaiah", "jer": "jeremiah", "lam": "lamentations", "ezek": "ezekiel", "dan": "daniel",
  "hos": "hosea", "obad": "obadiah", "mic": "micah", "hab": "habakkuk", "zeph": "zephaniah",
  "hag": "haggai", "zech": "zechariah", "mal": "malachi",
  "matt": "matthew", "mk": "mark", "lk": "luke", "jn": "john",
  "acts": "acts", "rom": "romans", "gal": "galatians", "eph": "ephesians",
  "phil": "philippians", "col": "colossians", "heb": "hebrews", "jas": "james",
};

const WORD_NUMS: Record<string, number> = {
  zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9,
  ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16,
  seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50,
  sixty: 60, seventy: 70, eighty: 80, ninety: 90,
};

function normalizeSpokenNumbers(input: string): string {
  // Ordinals at book start: first/1st, second/2nd, third/3rd -> 1/2/3
  let s = input
    .toLowerCase()
    .replace(/\b(first|1st)\b/g, "1")
    .replace(/\b(second|2nd)\b/g, "2")
    .replace(/\b(third|3rd)\b/g, "3");

  // Compound tens + units: e.g. "twenty three" / "twenty-three" -> "23"
  s = s.replace(
    /\b(twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)[-\s]+(one|two|three|four|five|six|seven|eight|nine)\b/g,
    (_, t, u) => String(WORD_NUMS[t] + WORD_NUMS[u])
  );

  // Standalone number words
  s = s.replace(
    /\b(zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)\b/g,
    (w) => String(WORD_NUMS[w])
  );

  // Normalize "chapter X verse Y" / "ch X vs Y" -> "X:Y"
  s = s.replace(/\bchapter\s+(\d+)\s*(?:verses?|vs\.?|v\.?)\s*(\d+)\b/g, "$1:$2");
  s = s.replace(/\b(\d+)\s*(?:verses?|vs\.?|v\.?)\s*(\d+)\b/g, "$1:$2");
  return s;
}

/** Detect ANY Bible reference in natural spoken or typed text and return normalized key */
function detectBibleRef(text: string): string | null {
  const normalized = normalizeSpokenNumbers(text);
  const pattern = /(?:(\b[123])\s+)?([a-z]+(?:\s+of\s+[a-z]+)?)\s+(\d+)[:\s]+(\d+)\b/g;
  let match: RegExpExecArray | null;
  let lastMatched: string | null = null;

  while ((match = pattern.exec(normalized)) !== null) {
    const num = (match[1] || "").trim();
    const rawBook = (match[2] || "").trim();
    const chap = match[3];
    const verse = match[4];

    const candidateWithNum = num ? `${num} ${rawBook}` : rawBook;
    const resolved =
      BOOK_ALIASES[candidateWithNum] ||
      BOOK_ALIASES[rawBook] ||
      candidateWithNum;

    const canonical = resolved === "psalms" ? "psalm" : resolved;
    if (CANONICAL_BOOKS.has(canonical)) {
      lastMatched = `${canonical} ${chap}:${verse}`;
    }
  }

  return lastMatched;
}

async function fetchVerseOnline(ref: string): Promise<string | null> {
  try {
    const encoded = encodeURIComponent(ref);
    const res = await fetch(`https://bible-api.com/${encoded}?translation=kjv`);
    if (!res.ok) return null;
    const data = await res.json() as { text?: string };
    return (data.text ?? "").replace(/\n/g, " ").trim() || null;
  } catch {
    return null;
  }
}

type SpeechRecognitionEvent = {
  resultIndex?: number;
  results: SpeechRecognitionResultList;
};
type SpeechRecognitionInstance = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((e: SpeechRecognitionEvent) => void) | null;
  onend: (() => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  start: () => void;
  stop: () => void;
};

declare const webkitSpeechRecognition: new () => SpeechRecognitionInstance;
declare const SpeechRecognition: new () => SpeechRecognitionInstance;

interface AiBiblePanelProps {
  onApply: (target: "stream" | "projector" | "both" | "clear", slide: BibleSlide) => void;
  bibleAppStream: MediaStream | null;
  bibleAppUrl: string;
  onChangeBibleAppUrl: (url: string) => void;
  onStartBibleAppCapture: () => Promise<MediaStream | null>;
  onStopBibleAppCapture: () => void;
  onApplyBibleApp: (
    target: "stream" | "projector" | "both" | "clear",
    displayMode: BibleDisplayMode
  ) => void;
}

export const AiBiblePanel: React.FC<AiBiblePanelProps> = ({
  onApply,
  bibleAppStream,
  bibleAppUrl,
  onChangeBibleAppUrl,
  onStartBibleAppCapture,
  onStopBibleAppCapture,
  onApplyBibleApp,
}) => {
  const [sourceTab, setSourceTab]         = useState<"ai" | "bibleshow">("ai");
  const [displayMode, setDisplayMode]     = useState<BibleDisplayMode>("lower-third");
  const [listening, setListening]           = useState(false);
  const [transcript, setTranscript]         = useState("");
  const [detected, setDetected]             = useState<string | null>(null);
  const [slide, setSlide]                   = useState<BibleSlide | null>(null);
  const [loading, setLoading]               = useState(false);
  const [log, setLog]                       = useState<string[]>([]);
  const [manualRef, setManualRef]           = useState("");
  const [autoProject, setAutoProject]       = useState<"both" | "projector" | "stream" | "off">("both");
  const [projected, setProjected]           = useState(false);
  const [speechErrorHint, setSpeechErrorHint] = useState<string | null>(null);
  const [bibleAppLive, setBibleAppLive]     = useState(false);
  const [lastTarget, setLastTarget]         = useState<"stream" | "projector" | "both">("both");
  const recogRef = useRef<SpeechRecognitionInstance | null>(null);
  const wantListeningRef = useRef(false);
  const displayModeRef = useRef<BibleDisplayMode>(displayMode);
  displayModeRef.current = displayMode;
  const autoProjectRef = useRef(autoProject);
  autoProjectRef.current = autoProject;
  const lastDetectedRef = useRef<{ key: string; at: number }>({ key: "", at: 0 });

  const addLog = useCallback((msg: string) => {
    setLog((p) => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...p].slice(0, 20));
  }, []);

  const resolveSlide = useCallback(async (key: string) => {
    setDetected(key);
    setLoading(true);
    addLog(`Detected: ${key}`);

    const targetMode = autoProjectRef.current;
    const local = KJV_SNIPPETS[key];
    if (local) {
      const s: BibleSlide = {
        visible: true,
        reference: local.ref,
        text: local.text,
        version: "KJV",
        displayMode: displayModeRef.current,
      };
      setSlide(s);
      setLoading(false);
      addLog(`Loaded offline: ${local.ref}`);

      if (targetMode !== "off") {
        onApply(targetMode, s);
        setLastTarget(targetMode);
        setProjected(true);
        addLog(`Auto-streamed (${displayModeRef.current}) → ${targetMode}`);
      }
      return;
    }

    // Try online fetch (bible-api.com supports all 66 books)
    addLog("Fetching verse…");
    const text = await fetchVerseOnline(key);
    if (text) {
      const ref = key.replace(/\b\w/g, (c) => c.toUpperCase());
      const s: BibleSlide = {
        visible: true,
        reference: ref,
        text,
        version: "KJV",
        displayMode: displayModeRef.current,
      };
      setSlide(s);
      addLog(`Loaded: ${ref}`);
      if (targetMode !== "off") {
        onApply(targetMode, s);
        setLastTarget(targetMode);
        setProjected(true);
        addLog(`Auto-streamed (${displayModeRef.current}) → ${targetMode}`);
      }
    } else {
      addLog(`Could not fetch: ${key}`);
    }
    setLoading(false);
  }, [addLog, onApply]);

  const handleDetectedSpeechText = useCallback(
    (chunk: string) => {
      const ref = detectBibleRef(chunk);
      if (!ref) return;
      const now = Date.now();
      if (lastDetectedRef.current.key === ref && now - lastDetectedRef.current.at < 4000) {
        return;
      }
      lastDetectedRef.current = { key: ref, at: now };
      resolveSlide(ref);
    },
    [resolveSlide]
  );

  /* ── SpeechRecognition (always-on auto-restart + interim pick-up) ── */
  const startListening = useCallback(() => {
    const SR = (typeof SpeechRecognition !== "undefined" ? SpeechRecognition :
                typeof webkitSpeechRecognition !== "undefined" ? webkitSpeechRecognition : null);
    if (!SR) {
      setSpeechErrorHint("Browser Speech API unavailable here. Use Chrome/Edge or dictate with Win+H in the box below.");
      addLog("Speech Recognition not supported in this browser.");
      return;
    }

    setSpeechErrorHint(null);
    wantListeningRef.current = true;

    try {
      recogRef.current?.stop();
    } catch {
      /* ignore */
    }

    const rec = new SR();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = "en-US";

    rec.onresult = (e: SpeechRecognitionEvent) => {
      const startIdx = e.resultIndex ?? 0;
      let combined = "";
      let hasFinal = false;

      for (let i = startIdx; i < e.results.length; i++) {
        const piece = e.results[i][0].transcript;
        combined += " " + piece;
        if (e.results[i].isFinal) hasFinal = true;
      }

      const trimmed = combined.trim();
      if (!trimmed) return;

      if (hasFinal) {
        setTranscript((p) => `${p} ${trimmed}`.trim().slice(-500));
      } else {
        setTranscript((p) => {
          const base = p.split(" | ")[0];
          return `${base ? base + " | " : ""}${trimmed}`.slice(-500);
        });
      }

      handleDetectedSpeechText(trimmed);
    };

    rec.onend = () => {
      if (wantListeningRef.current) {
        window.setTimeout(() => {
          if (!wantListeningRef.current) return;
          try {
            rec.start();
          } catch {
            setListening(false);
          }
        }, 250);
      } else {
        setListening(false);
      }
    };

    rec.onerror = (e: { error: string }) => {
      if (e.error === "no-speech" || e.error === "aborted") return;
      addLog(`Mic notice: ${e.error}`);
      if (e.error === "network" || e.error === "service-not-allowed") {
        wantListeningRef.current = false;
        setListening(false);
        setSpeechErrorHint(
          "Your browser blocked Web Speech (Brave disables Google Speech). Use Chrome/Edge, OR click the Live Dictation box below and press Win+H to dictate with zero permissions."
        );
      } else if (e.error === "not-allowed") {
        wantListeningRef.current = false;
        setListening(false);
        setSpeechErrorHint(
          "Mic permission denied in browser bar. Allow mic once OR use the Live Dictation box below (Win+H)."
        );
      }
    };

    try {
      rec.start();
      recogRef.current = rec;
      setListening(true);
      addLog("AI Bible Listener active — speak any verse to project & stream automatically.");
    } catch (err) {
      wantListeningRef.current = false;
      setListening(false);
      addLog(`Start failed: ${err instanceof Error ? err.message : "unknown"}`);
    }
  }, [addLog, handleDetectedSpeechText]);

  const stopListening = () => {
    wantListeningRef.current = false;
    recogRef.current?.stop();
    recogRef.current = null;
    setListening(false);
    addLog("Stopped listening.");
  };

  // Auto-start silently with ZERO popup if mic permission was already granted
  useEffect(() => {
    let cancelled = false;
    if (navigator.permissions?.query) {
      navigator.permissions
        .query({ name: "microphone" as PermissionName })
        .then((status) => {
          if (!cancelled && status.state === "granted") {
            startListening();
          }
        })
        .catch(() => {
          /* ignore if unsupported */
        });
    }
    return () => {
      cancelled = true;
      wantListeningRef.current = false;
      recogRef.current?.stop();
    };
  }, [startListening]);

  const handleManualSearch = async () => {
    if (!manualRef.trim()) return;
    const parsed = detectBibleRef(manualRef);
    const key = parsed || manualRef.toLowerCase().replace(/\s+/g, " ").trim();
    await resolveSlide(key);
  };

  const handleChangeDisplayMode = (nextMode: BibleDisplayMode) => {
    setDisplayMode(nextMode);
    if (slide) {
      const updated = { ...slide, displayMode: nextMode };
      setSlide(updated);
      if (projected) {
        onApply(lastTarget, updated);
      }
    }
    if (bibleAppLive) {
      onApplyBibleApp(lastTarget, nextMode);
    }
  };

  return (
    <div className="rounded-xl border border-obsidian-700 bg-obsidian-900/95">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-obsidian-700/80 px-3 py-2">
        <div className="flex flex-wrap items-center gap-2">
          <BookOpen className="h-4 w-4 text-gold-400" />
          <span className="text-xs font-black uppercase tracking-wider text-zinc-200">
            Bible &amp; BibleShow
          </span>

          {/* Source Switch: AI Built-in vs External BibleShow */}
          <div className="flex items-center rounded-lg border border-obsidian-700 bg-obsidian-950 p-0.5">
            <button
              type="button"
              onClick={() => setSourceTab("ai")}
              className={`flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-bold transition ${
                sourceTab === "ai" ? "bg-gold-500 text-obsidian-950" : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              <Brain className="h-3 w-3" />
              AI Capture
            </button>
            <button
              type="button"
              onClick={() => setSourceTab("bibleshow")}
              className={`flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-bold transition ${
                sourceTab === "bibleshow" ? "bg-gold-500 text-obsidian-950" : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              <ExternalLink className="h-3 w-3" />
              BibleShow App
            </button>
          </div>

          {sourceTab === "ai" && (
            <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold uppercase ${
              listening ? "bg-red-500 text-white animate-pulse" : "bg-obsidian-800 text-zinc-500"
            }`}>
              {listening ? "● LISTENING" : "IDLE"}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Display Mode: Full Screen | Half Screen | Lower Third */}
          <div className="flex items-center gap-0.5 rounded-lg border border-obsidian-700 bg-obsidian-950 p-0.5">
            {(
              [
                { id: "fullscreen", label: "Full", icon: Maximize2, title: "Full Screen Bible" },
                { id: "half-screen", label: "Half", icon: Rows, title: "Half Screen Bible" },
                { id: "lower-third", label: "Lower 3rd", icon: PanelBottom, title: "Lower Third Bible" },
              ] as const
            ).map((m) => {
              const Icon = m.icon;
              return (
                <button
                  key={m.id}
                  type="button"
                  title={m.title}
                  onClick={() => handleChangeDisplayMode(m.id)}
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

          {sourceTab === "ai" && (
            <>
              {/* Auto-project target */}
              <div className="flex items-center gap-1 rounded-lg border border-obsidian-700 bg-obsidian-950 p-0.5">
                <span className="px-1.5 text-[10px] text-zinc-500">Auto:</span>
                {(["both", "projector", "stream", "off"] as const).map((t) => (
                  <button key={t} type="button" onClick={() => setAutoProject(t)}
                    className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase transition ${
                      autoProject === t
                        ? t === "off" ? "bg-zinc-600 text-white" : "bg-gold-500 text-obsidian-950"
                        : "text-zinc-400 hover:text-zinc-200"
                    }`}>{t}</button>
                ))}
              </div>

              {/* Mic Toggle */}
              <button
                type="button"
                onClick={() => (listening ? stopListening() : startListening())}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition active:scale-95 ${
                  listening
                    ? "bg-red-600 text-white"
                    : "border border-obsidian-700 bg-obsidian-800 text-zinc-200 hover:border-gold-500/50"
                }`}
              >
                {listening ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5 text-gold-400" />}
                {listening ? "Stop AI" : "Start AI"}
              </button>
            </>
          )}
        </div>
      </div>

      {sourceTab === "bibleshow" ? (
        /* ── EXTERNAL BIBLESHOW APP INTEGRATION ── */
        <div className="grid grid-cols-1 gap-3 p-3 md:grid-cols-2">
          <div className="space-y-2.5">
            <div className="rounded-lg border border-obsidian-700 bg-obsidian-950 p-3">
              <p className="text-xs font-bold text-gold-300">1. Capture Running BibleShow Window</p>
              <p className="mt-0.5 text-[11px] text-zinc-400">
                Open <strong>BibleShow</strong>, EasyWorship, or OpenLP on your computer and capture its output window directly.
              </p>
              <div className="mt-2.5 flex gap-2">
                <button
                  type="button"
                  onClick={() => onStartBibleAppCapture()}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-gold-500 px-3 py-2 text-xs font-black uppercase text-obsidian-950 hover:bg-gold-400"
                >
                  <Monitor className="h-3.5 w-3.5" />
                  {bibleAppStream ? "Switch BibleShow Window" : "Capture BibleShow Window"}
                </button>
                {bibleAppStream && (
                  <button
                    type="button"
                    onClick={() => {
                      onStopBibleAppCapture();
                      onApplyBibleApp("clear", displayMode);
                      setBibleAppLive(false);
                    }}
                    className="flex items-center gap-1 rounded-lg border border-red-500/50 bg-red-950/40 px-3 py-2 text-xs font-bold text-red-300 hover:bg-red-600/30"
                    title="Disconnect external BibleShow"
                  >
                    <Square className="h-3 w-3 fill-current" /> Stop
                  </button>
                )}
              </div>
            </div>

            <div className="rounded-lg border border-obsidian-700 bg-obsidian-950 p-3">
              <p className="text-xs font-bold text-zinc-200">2. Or Stage Web View URL (Optional)</p>
              <div className="mt-1.5 flex gap-1.5">
                <input
                  type="text"
                  value={bibleAppUrl}
                  onChange={(e) => onChangeBibleAppUrl(e.target.value)}
                  placeholder="http://localhost:4316/stage"
                  className="w-full rounded-lg border border-obsidian-700 bg-obsidian-900 px-2.5 py-1.5 font-mono text-xs text-zinc-200 outline-none focus:border-gold-500"
                />
                {bibleAppUrl && (
                  <button
                    type="button"
                    onClick={() => onChangeBibleAppUrl("")}
                    className="rounded-lg border border-obsidian-700 bg-obsidian-800 px-2 text-zinc-400 hover:text-white"
                    title="Clear URL"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-obsidian-700 bg-black">
              <VideoFeed
                stream={bibleAppStream}
                sourceType="bible-app"
                bibleAppUrl={bibleAppUrl}
                objectFit="contain"
              />
              <span className="pointer-events-none absolute left-2 top-2 rounded bg-black/75 px-2 py-0.5 text-[9px] font-bold uppercase text-gold-300">
                Mode: {displayMode}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                disabled={!bibleAppStream && !bibleAppUrl.trim()}
                onClick={() => {
                  onApplyBibleApp("projector", displayMode);
                  setLastTarget("projector");
                  setBibleAppLive(true);
                }}
                className="flex items-center justify-center gap-1 rounded-lg bg-gold-500 py-2 text-[11px] font-black uppercase text-obsidian-950 hover:bg-gold-400 disabled:opacity-40"
              >
                <Send className="h-3 w-3" /> Projector
              </button>
              <button
                type="button"
                disabled={!bibleAppStream && !bibleAppUrl.trim()}
                onClick={() => {
                  onApplyBibleApp("stream", displayMode);
                  setLastTarget("stream");
                  setBibleAppLive(true);
                }}
                className="flex items-center justify-center gap-1 rounded-lg bg-red-600 py-2 text-[11px] font-black uppercase text-white hover:bg-red-500 disabled:opacity-40"
              >
                <Send className="h-3 w-3" /> Stream
              </button>
              <button
                type="button"
                disabled={!bibleAppStream && !bibleAppUrl.trim()}
                onClick={() => {
                  onApplyBibleApp("both", displayMode);
                  setLastTarget("both");
                  setBibleAppLive(true);
                }}
                className="flex items-center justify-center gap-1 rounded-lg bg-emerald-600 py-2 text-[11px] font-black uppercase text-white hover:bg-emerald-500 disabled:opacity-40"
              >
                <ChevronRight className="h-3 w-3" /> Both
              </button>
              <button
                type="button"
                onClick={() => {
                  onApplyBibleApp("clear", displayMode);
                  setBibleAppLive(false);
                }}
                className="col-span-3 flex items-center justify-center gap-1.5 rounded-lg border border-obsidian-700 bg-obsidian-800 py-1.5 text-[10px] font-bold uppercase text-zinc-300 hover:text-white"
              >
                <RotateCcw className="h-3 w-3" /> Reset / Clear BibleShow Overlay
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* ── AI AUTO-CAPTURE & BUILT-IN BIBLE ── */

      <div className="grid grid-cols-1 gap-3 p-3 md:grid-cols-2">
        {/* LEFT: Live capture + manual search */}
        <div className="space-y-2">
          {/* Manual search bar */}
          <div className="flex gap-1.5">
            <input
              type="text"
              value={manualRef}
              onChange={(e) => setManualRef(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleManualSearch()}
              placeholder="Type reference (e.g. John 3:16) or search…"
              className="w-full rounded-lg border border-obsidian-700 bg-obsidian-950 px-3 py-1.5 text-xs text-zinc-200 outline-none focus:border-gold-500"
            />
            <button
              type="button"
              onClick={handleManualSearch}
              disabled={loading}
              className="rounded-lg border border-obsidian-700 bg-obsidian-800 px-3 py-1.5 text-zinc-300 hover:border-gold-500/60 hover:text-gold-300"
            >
              {loading ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Search className="h-3.5 w-3.5" />}
            </button>
          </div>

          {/* Browser speech fallback hint */}
          {speechErrorHint && (
            <div className="rounded-lg border border-amber-500/40 bg-amber-950/30 px-2.5 py-2 text-[11px] text-amber-200">
              {speechErrorHint}
            </div>
          )}

          {/* Always-Ready Live Transcript / Dictation Auto-Capture */}
          <div className={`rounded-lg border p-2 ${listening ? "border-red-500/40 bg-red-950/20" : "border-obsidian-700 bg-obsidian-950"}`}>
            <div className="mb-1 flex items-center justify-between">
              <p className={`text-[10px] font-bold uppercase ${listening ? "text-red-400" : "text-zinc-400"}`}>
                <Sparkles className="mr-1 inline h-3 w-3" />
                {listening ? "AI Listening Live — Speak a verse…" : "Live Dictation / Auto-Detect (Win+H or Paste)"}
              </p>
              {transcript && (
                <button
                  type="button"
                  onClick={() => setTranscript("")}
                  className="text-[10px] text-zinc-500 hover:text-zinc-300"
                >
                  Clear
                </button>
              )}
            </div>
            <textarea
              rows={2}
              value={transcript}
              onChange={(e) => {
                const val = e.target.value;
                setTranscript(val);
                handleDetectedSpeechText(val);
              }}
              placeholder="Speak with Start AI, or click here & press Win+H (Windows Dictation) — e.g. 'Now let us read John chapter 3 verse 16'"
              className="w-full resize-none rounded bg-black/40 p-1.5 font-mono text-[11px] text-zinc-200 outline-none focus:border-gold-500"
            />
          </div>

          {/* Quick verse buttons */}
          <div>
            <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-zinc-500">
              Quick Verses
            </p>
            <div className="grid grid-cols-2 gap-1">
              {["John 3:16", "Psalm 23:1", "Romans 8:28", "Isaiah 41:10", "Philippians 4:13", "Proverbs 3:5"].map((ref) => (
                <button
                  key={ref}
                  type="button"
                  onClick={() => resolveSlide(ref.toLowerCase())}
                  className="flex items-center gap-1 rounded-md border border-obsidian-700 bg-obsidian-950 px-2 py-1 text-left text-[10px] font-semibold text-zinc-200 hover:border-gold-500/60"
                >
                  <BookOpen className="h-3 w-3 shrink-0 text-gold-400/60" />
                  <span className="truncate">{ref}</span>
                </button>
              ))}
            </div>
          </div>

          {/* AI event log */}
          <div>
            <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-zinc-500">AI Log</p>
            <div className="max-h-20 space-y-0.5 overflow-y-auto rounded-lg border border-obsidian-700 bg-obsidian-950 p-2">
              {log.length === 0
                ? <p className="text-[10px] text-zinc-600">No events yet.</p>
                : log.map((l, i) => (
                  <p key={i} className="font-mono text-[9px] text-zinc-400">{l}</p>
                ))
              }
            </div>
          </div>
        </div>

        {/* RIGHT: Detected verse card + actions */}
        <div className="flex flex-col gap-2">
          {slide ? (
            <>
              <div className="rounded-xl border border-gold-500/40 bg-gradient-to-br from-obsidian-900 to-obsidian-950 p-4 shadow-lg">
                {/* Verse preview */}
                <div className="mb-2 flex items-start justify-between">
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-gold-400">
                      {slide.reference} · {slide.version}
                    </p>
                    {projected && (
                      <span className="mt-0.5 inline-flex items-center gap-1 rounded bg-emerald-500/20 px-1.5 py-0.5 text-[9px] font-bold text-emerald-300">
                        <Check className="h-2.5 w-2.5" /> Auto-Projected
                      </span>
                    )}
                  </div>
                  <button type="button" onClick={() => { setSlide(null); setDetected(null); setProjected(false); }}
                    className="text-zinc-500 hover:text-zinc-200">
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
                <textarea
                  rows={4}
                  value={slide.text}
                  onChange={(e) => setSlide((s) => s ? { ...s, text: e.target.value } : s)}
                  className="w-full resize-none rounded bg-black/40 p-2 font-serif text-sm italic leading-relaxed text-zinc-100 outline-none focus:border-gold-500"
                />
              </div>

              {/* Send controls */}
              <div className="grid grid-cols-3 gap-1.5">
                <button type="button" onClick={() => {
                  const s = { ...slide, displayMode };
                  setSlide(s);
                  onApply("projector", s);
                  setLastTarget("projector");
                  setProjected(true);
                }}
                  className="flex items-center justify-center gap-1 rounded-lg bg-gold-500 py-2 text-[11px] font-black uppercase text-obsidian-950 hover:bg-gold-400">
                  <Send className="h-3 w-3" /> Projector
                </button>
                <button type="button" onClick={() => {
                  const s = { ...slide, displayMode };
                  setSlide(s);
                  onApply("stream", s);
                  setLastTarget("stream");
                  setProjected(true);
                }}
                  className="flex items-center justify-center gap-1 rounded-lg bg-red-600 py-2 text-[11px] font-black uppercase text-white hover:bg-red-500">
                  <Send className="h-3 w-3" /> Stream
                </button>
                <button type="button" onClick={() => {
                  const s = { ...slide, displayMode };
                  setSlide(s);
                  onApply("both", s);
                  setLastTarget("both");
                  setProjected(true);
                }}
                  className="flex items-center justify-center gap-1 rounded-lg bg-emerald-600 py-2 text-[11px] font-black uppercase text-white hover:bg-emerald-500">
                  <ChevronRight className="h-3 w-3" /> Both
                </button>
                <button type="button" onClick={() => { onApply("clear", slide); setProjected(false); }}
                  className="col-span-3 flex items-center justify-center gap-1.5 rounded-lg border border-obsidian-700 bg-obsidian-800 py-1.5 text-[10px] font-bold uppercase text-zinc-300 hover:text-white">
                  <RotateCcw className="h-3 w-3" /> Clear / Reset Verse from Screen
                </button>
              </div>

              {/* Next verse quick-advance */}
              {detected && (
                <button
                  type="button"
                  onClick={() => {
                    const parts = detected.match(/^(.*?)\s(\d+):(\d+)$/);
                    if (parts) {
                      const nextKey = `${parts[1]} ${parts[2]}:${Number(parts[3]) + 1}`;
                      resolveSlide(nextKey);
                    }
                  }}
                  className="flex items-center justify-center gap-1.5 rounded-lg border border-obsidian-700 bg-obsidian-800 py-1.5 text-[10px] font-semibold text-zinc-300 hover:text-gold-300"
                >
                  <ChevronDown className="h-3 w-3" /> Next Verse
                </button>
              )}
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center rounded-xl border-2 border-dashed border-obsidian-700 p-6 text-center text-zinc-500">
              <Brain className="mb-2 h-8 w-8 text-gold-400/40" />
              <p className="text-xs font-semibold text-zinc-400">
                Start the AI Listener or type a verse reference
              </p>
              <p className="mt-1 text-[10px] text-zinc-600">
                e.g. "Now let's go to John chapter 3 verse 16"
              </p>
            </div>
          )}
        </div>
      </div>
      )}
    </div>
  );
};
