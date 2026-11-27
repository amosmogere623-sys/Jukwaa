import React, { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronUp,
  Flame,
  Heart,
  HelpCircle,
  Info,
  MessageSquare,
  Radio,
  Send,
  Share2,
  Users,
  Volume2,
  VolumeX,
} from "lucide-react";
import {
  FloatingReaction,
  LiveStage,
  StageChatMessage,
  StageQuestion,
  StudentProfile,
} from "../../types/studentSocial";
import { StudentSocialStore } from "../../stores/studentSocialStore";

interface StageWatchRoomProps {
  stage: LiveStage;
  currentStudent: StudentProfile;
  onBack: () => void;
  onEnterStudio: () => void;
}

export const StageWatchRoom: React.FC<StageWatchRoomProps> = ({
  stage,
  currentStudent,
  onBack,
  onEnterStudio,
}) => {
  const [activeSideTab, setActiveSideTab] = useState<"chat" | "qna" | "info">("chat");
  const [messages, setMessages] = useState<StageChatMessage[]>([]);
  const [questions, setQuestions] = useState<StageQuestion[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [questionInput, setQuestionInput] = useState("");
  const [reactions, setReactions] = useState<FloatingReaction[]>([]);
  const [likes, setLikes] = useState(stage.totalLikes);
  const [viewers, setViewers] = useState(stage.viewerCount);
  const [isMuted, setIsMuted] = useState(false);
  const [showShareNotification, setShowShareNotification] = useState(false);

  const chatEndRef = useRef<HTMLDivElement>(null);

  // Load chat and questions
  useEffect(() => {
    setMessages(StudentSocialStore.getMessages(stage.id));
    setQuestions(StudentSocialStore.getQuestions(stage.id));
  }, [stage.id]);

  // Auto scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Simulate viewer fluctuation and occasional simulated reactions
  useEffect(() => {
    const interval = setInterval(() => {
      setViewers((prev) => Math.max(12, prev + (Math.floor(Math.random() * 5) - 2)));
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const triggerReaction = (emoji: string) => {
    const id = "react-" + Date.now() + "-" + Math.random().toString(36).substring(2, 6);
    const leftOffset = 20 + Math.random() * 60; // random position across stage
    const newReaction: FloatingReaction = { id, emoji, leftOffset };
    setReactions((prev) => [...prev, newReaction]);
    setLikes((prev) => prev + 1);

    setTimeout(() => {
      setReactions((prev) => prev.filter((r) => r.id !== id));
    }, 2800);
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const newMsg: StageChatMessage = {
      id: "msg-" + Date.now(),
      stageId: stage.id,
      sender: currentStudent,
      text: chatInput.trim(),
      timestamp: "Just now",
      isHost: currentStudent.id === stage.host.id,
    };

    StudentSocialStore.addMessage(stage.id, newMsg);
    setMessages((prev) => [...prev, newMsg]);
    setChatInput("");
  };

  const handleAskQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!questionInput.trim()) return;

    const newQ: StageQuestion = {
      id: "q-" + Date.now(),
      stageId: stage.id,
      asker: currentStudent,
      question: questionInput.trim(),
      upvotes: 1,
      upvotedByUser: true,
      isAnswered: false,
      timestamp: "Just now",
    };

    const updated = [newQ, ...questions];
    setQuestions(updated);
    StudentSocialStore.saveQuestions(stage.id, updated);
    setQuestionInput("");
  };

  const handleToggleUpvote = (questionId: string) => {
    const updated = questions.map((q) => {
      if (q.id === questionId) {
        const nextUpvoted = !q.upvotedByUser;
        return {
          ...q,
          upvotedByUser: nextUpvoted,
          upvotes: nextUpvoted ? q.upvotes + 1 : q.upvotes - 1,
        };
      }
      return q;
    });
    setQuestions(updated);
    StudentSocialStore.saveQuestions(stage.id, updated);
  };

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href);
    setShowShareNotification(true);
    setTimeout(() => setShowShareNotification(false), 2500);
  };

  const quickEmojis = ["🔥", "🎓", "👏", "⚡", "💡", "❤️", "🚀", "🙌"];

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-obsidian-950 text-zinc-100 flex flex-col">
      {/* Top Bar inside Room */}
      <div className="bg-obsidian-900/90 border-b border-obsidian-800 px-4 py-2.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-obsidian-800 hover:bg-obsidian-700 text-xs font-semibold text-zinc-300 transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>All Stages</span>
          </button>

          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-black uppercase tracking-wider bg-red-600 text-white animate-pulse">
              <Radio className="w-3 h-3" />
              LIVE
            </span>
            <h1 className="text-sm sm:text-base font-bold text-zinc-100 truncate max-w-md sm:max-w-xl">
              {stage.title}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleShare}
            className="relative flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-obsidian-800 hover:bg-obsidian-700 text-xs text-zinc-300 transition"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Share</span>
            {showShareNotification && (
              <span className="absolute -top-7 right-0 px-2 py-0.5 rounded bg-gold-500 text-obsidian-950 font-bold text-[10px] shadow-lg">
                Link copied!
              </span>
            )}
          </button>

          {currentStudent.id === stage.host.id && (
            <button
              onClick={onEnterStudio}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-gold-500 text-obsidian-950 font-bold text-xs shadow-md shadow-gold-500/20 hover:bg-gold-400 transition"
            >
              <span>Manage in Studio</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Content: Video Stage (Left) & Social Interaction Panel (Right) */}
      <div className="flex-1 flex flex-col lg:flex-row max-w-7xl mx-auto w-full p-3 sm:p-4 gap-4">
        {/* Left: Video Stage Player */}
        <div className="flex-1 flex flex-col gap-3">
          {/* Video Theater Screen */}
          <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-obsidian-900 border border-obsidian-800 shadow-2xl flex items-center justify-center group">
            {/* Background Stage Image / Video Simulation */}
            <img
              src={stage.thumbnailUrl}
              alt={stage.title}
              className="absolute inset-0 w-full h-full object-cover filter brightness-75 contrast-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-obsidian-950 via-obsidian-950/40 to-transparent" />

            {/* Stage Visual Effects / Live Watermark */}
            <div className="absolute top-4 left-4 flex items-center gap-2">
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-obsidian-950/80 backdrop-blur-md border border-white/10 text-xs font-semibold text-white">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-ping"></span>
                <span>JUKWAA STAGE 01</span>
              </div>
              <div className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-obsidian-950/80 backdrop-blur-md border border-white/10 text-xs font-medium text-zinc-300">
                <Users className="w-3.5 h-3.5 text-gold-400" />
                <span>{viewers.toLocaleString()} watching</span>
              </div>
            </div>

            {/* Floating Emojis Animation Container */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
              {reactions.map((r) => (
                <div
                  key={r.id}
                  style={{ left: `${r.leftOffset}%` }}
                  className="absolute bottom-8 text-3xl animate-bounce transition-all duration-1000 transform -translate-y-48 opacity-90"
                >
                  {r.emoji}
                </div>
              ))}
            </div>

            {/* Stage Lower Banner / Speaker Card */}
            <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between pointer-events-auto">
              <div className="bg-obsidian-950/85 backdrop-blur-md border border-obsidian-700/80 p-3 rounded-xl max-w-lg shadow-xl">
                <div className="flex items-center gap-2.5">
                  <img
                    src={stage.host.avatar}
                    alt={stage.host.fullName}
                    className="w-10 h-10 rounded-lg object-cover border border-gold-500"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-zinc-100">{stage.host.fullName}</span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-gold-500/20 text-gold-300 font-bold border border-gold-500/30">
                        Speaker
                      </span>
                    </div>
                    <p className="text-xs text-zinc-400">
                      {stage.host.course} &bull; {stage.host.yearOfStudy}
                    </p>
                  </div>
                </div>
                {stage.pinnedNotice && (
                  <div className="mt-2 text-[11px] text-amber-200/90 font-medium bg-amber-500/10 px-2 py-1 rounded border border-amber-500/20">
                    {stage.pinnedNotice}
                  </div>
                )}
              </div>

              {/* Player Overlay Controls */}
              <div className="flex items-center gap-2 bg-obsidian-950/80 backdrop-blur-md p-1.5 rounded-xl border border-obsidian-800">
                <button
                  onClick={() => setIsMuted(!isMuted)}
                  className="p-2 text-zinc-300 hover:text-white rounded-lg hover:bg-obsidian-800 transition"
                  title={isMuted ? "Unmute" : "Mute"}
                >
                  {isMuted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4 text-zinc-200" />}
                </button>
              </div>
            </div>
          </div>

          {/* Floating Reactions Bar under the Stage */}
          <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 bg-obsidian-900/60 rounded-xl border border-obsidian-800/80">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-semibold text-zinc-400 mr-1 flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 text-gold-400" />
                Live Cheers:
              </span>
              <div className="flex items-center gap-1">
                {quickEmojis.map((emoji) => (
                  <button
                    key={emoji}
                    onClick={() => triggerReaction(emoji)}
                    className="w-8 h-8 rounded-lg bg-obsidian-800 hover:bg-obsidian-700 hover:scale-125 transition-transform flex items-center justify-center text-base"
                    title={`Send ${emoji}`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs font-bold text-zinc-300">
              <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />
              <span>{likes.toLocaleString()} Cheers</span>
            </div>
          </div>

          {/* Stage Description & Tags */}
          <div className="bg-obsidian-900/70 p-4 rounded-xl border border-obsidian-800">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="px-2 py-0.5 rounded text-xs font-bold bg-gold-500/20 text-gold-300 border border-gold-500/30">
                {stage.category}
              </span>
              {stage.clubName && (
                <span className="px-2 py-0.5 rounded text-xs font-medium bg-obsidian-800 text-zinc-300">
                  {stage.clubName}
                </span>
              )}
            </div>
            <p className="text-sm text-zinc-300 leading-relaxed">{stage.description}</p>
            <div className="flex flex-wrap gap-1.5 mt-3">
              {stage.tags.map((t) => (
                <span key={t} className="text-xs font-mono text-zinc-400 hover:text-gold-400 cursor-pointer">
                  #{t}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Social Interaction Dock (Live Chat / Audience Q&A / Info) */}
        <div className="w-full lg:w-96 flex flex-col bg-obsidian-900 border border-obsidian-800 rounded-2xl overflow-hidden h-[540px] lg:h-auto shadow-xl">
          {/* Tabs */}
          <div className="flex items-center border-b border-obsidian-800 bg-obsidian-950/60 p-1">
            <button
              onClick={() => setActiveSideTab("chat")}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition ${
                activeSideTab === "chat"
                  ? "bg-obsidian-800 text-gold-300 shadow"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Live Chat</span>
            </button>
            <button
              onClick={() => setActiveSideTab("qna")}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition ${
                activeSideTab === "qna"
                  ? "bg-obsidian-800 text-gold-300 shadow"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Audience Q&A</span>
              {questions.length > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-gold-500 text-obsidian-950 text-[10px] font-black">
                  {questions.length}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveSideTab("info")}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition ${
                activeSideTab === "info"
                  ? "bg-obsidian-800 text-gold-300 shadow"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              <Info className="w-3.5 h-3.5" />
              <span>Host Bio</span>
            </button>
          </div>

          {/* TAB 1: LIVE CHAT */}
          {activeSideTab === "chat" && (
            <div className="flex-1 flex flex-col min-h-0">
              {/* Messages Scroll Area */}
              <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
                {messages.map((m) => (
                  <div key={m.id} className="text-xs">
                    <div className="flex items-baseline gap-1.5">
                      <span className="font-bold text-zinc-200">{m.sender.fullName}</span>
                      {m.isHost && (
                        <span className="text-[9px] px-1 py-0.2 rounded bg-red-600/80 text-white font-extrabold uppercase">
                          Host
                        </span>
                      )}
                      {m.isModerator && (
                        <span className="text-[9px] px-1 py-0.2 rounded bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30">
                          Mod
                        </span>
                      )}
                      <span className="text-[10px] text-zinc-400 font-mono">
                        {m.sender.course?.split(" ")[0]}
                      </span>
                      <span className="text-[9px] text-zinc-400 ml-auto">{m.timestamp}</span>
                    </div>
                    <p className="text-zinc-300 mt-0.5 break-words bg-obsidian-800/40 px-2.5 py-1.5 rounded-lg border border-obsidian-800/60">
                      {m.text}
                    </p>
                  </div>
                ))}
                <div ref={chatEndRef} />
              </div>

              {/* Chat Input Form */}
              <form onSubmit={handleSendMessage} className="p-2 border-t border-obsidian-800 bg-obsidian-950/80 flex gap-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder={`Chat as ${currentStudent.fullName.split(" ")[0]}...`}
                  className="flex-1 bg-obsidian-900 border border-obsidian-700 rounded-xl px-3 py-2 text-xs text-zinc-100 placeholder-zinc-400 focus:outline-none focus:border-gold-500"
                />
                <button
                  type="submit"
                  disabled={!chatInput.trim()}
                  className="px-3 py-2 rounded-xl bg-gold-500 hover:bg-gold-400 disabled:opacity-40 text-obsidian-950 font-bold text-xs flex items-center justify-center transition"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>
          )}

          {/* TAB 2: AUDIENCE Q&A */}
          {activeSideTab === "qna" && (
            <div className="flex-1 flex flex-col min-h-0">
              <div className="p-3 border-b border-obsidian-800 bg-obsidian-950/40">
                <form onSubmit={handleAskQuestion} className="flex gap-2">
                  <input
                    type="text"
                    value={questionInput}
                    onChange={(e) => setQuestionInput(e.target.value)}
                    placeholder="Ask a question for the speaker..."
                    className="flex-1 bg-obsidian-900 border border-obsidian-700 rounded-xl px-3 py-2 text-xs text-zinc-100 placeholder-zinc-400 focus:outline-none focus:border-gold-500"
                  />
                  <button
                    type="submit"
                    disabled={!questionInput.trim()}
                    className="px-3 py-2 rounded-xl bg-gold-500 hover:bg-gold-400 disabled:opacity-40 text-obsidian-950 font-bold text-xs"
                  >
                    Ask
                  </button>
                </form>
              </div>

              <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
                {questions.length === 0 ? (
                  <div className="text-center py-8 text-zinc-400 text-xs">
                    No questions yet. Be the first student to ask!
                  </div>
                ) : (
                  questions.map((q) => (
                    <div
                      key={q.id}
                      className={`p-3 rounded-xl border text-xs transition ${
                        q.isAnswered
                          ? "bg-emerald-950/20 border-emerald-800/40 text-zinc-300"
                          : "bg-obsidian-800/60 border-obsidian-700/60 text-zinc-200"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1">
                          <div className="flex items-center gap-1.5 mb-1">
                            <span className="font-bold text-zinc-200">{q.asker.fullName}</span>
                            <span className="text-[10px] text-gold-400 font-mono">
                              {q.asker.admissionNo}
                            </span>
                            {q.isAnswered && (
                              <span className="flex items-center gap-0.5 text-[9px] font-bold text-emerald-400 bg-emerald-500/10 px-1 py-0.2 rounded border border-emerald-500/20">
                                <CheckCircle2 className="w-2.5 h-2.5" /> Answered
                              </span>
                            )}
                          </div>
                          <p className="text-zinc-200 text-xs leading-relaxed">{q.question}</p>
                        </div>

                        {/* Upvote Button */}
                        <button
                          onClick={() => handleToggleUpvote(q.id)}
                          className={`flex flex-col items-center px-2 py-1 rounded-lg border text-xs font-bold transition ${
                            q.upvotedByUser
                              ? "bg-gold-500 text-obsidian-950 border-gold-400"
                              : "bg-obsidian-900 text-zinc-400 hover:text-zinc-200 border-obsidian-700"
                          }`}
                        >
                          <ChevronUp className="w-4 h-4" />
                          <span>{q.upvotes}</span>
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 3: HOST BIO & STAGE DETAILS */}
          {activeSideTab === "info" && (
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              <div className="text-center p-3 bg-obsidian-950/60 rounded-xl border border-obsidian-800">
                <img
                  src={stage.host.avatar}
                  alt={stage.host.fullName}
                  className="w-16 h-16 rounded-2xl object-cover mx-auto border-2 border-gold-500 shadow-md mb-2"
                />
                <h3 className="font-bold text-sm text-zinc-100">{stage.host.fullName}</h3>
                <p className="text-xs text-gold-400 font-medium">{stage.host.course}</p>
                <p className="text-[11px] text-zinc-400 font-mono mt-0.5">{stage.host.institution}</p>
                <p className="text-xs text-zinc-300 mt-2 italic px-2">{stage.host.bio}</p>
              </div>

              <div className="bg-obsidian-800/40 p-3 rounded-xl border border-obsidian-800 text-xs space-y-2">
                <div className="flex justify-between">
                  <span className="text-zinc-400">Department:</span>
                  <span className="text-zinc-200 font-medium">{stage.host.department}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-400">Academic Year:</span>
                  <span className="text-zinc-200 font-medium">{stage.host.yearOfStudy}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-400">Admission No:</span>
                  <span className="text-zinc-200 font-mono font-medium">{stage.host.admissionNo}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
