import React, { useState } from "react";
import {
  Flame,
  PlusCircle,
  Radio,
  Search,
  Sparkles,
  Tv,
  Users,
  Video,
} from "lucide-react";
import { LiveStage, StageCategory, StudentProfile } from "../../types/studentSocial";

interface LiveStagesHubProps {
  stages: LiveStage[];
  currentStudent: StudentProfile;
  onSelectStage: (stage: LiveStage) => void;
  onGoLive: () => void;
  onCreateStage: (newStage: Partial<LiveStage>) => void;
}

const CATEGORIES: ("All" | StageCategory)[] = [
  "All",
  "Tech & Innovation",
  "Campus Debates & Politics",
  "Entertainment & Music",
  "Study & Academic Help",
  "Fellowship & Faith",
];

export const LiveStagesHub: React.FC<LiveStagesHubProps> = ({
  stages,
  currentStudent,
  onSelectStage,
  onGoLive,
  onCreateStage,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<"All" | StageCategory>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState<StageCategory>("Tech & Innovation");
  const [newDescription, setNewDescription] = useState("");

  const filteredStages = stages.filter((stage) => {
    const matchesCategory =
      selectedCategory === "All" || stage.category === selectedCategory;
    const matchesSearch =
      stage.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      stage.host.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      stage.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    onCreateStage({
      title: newTitle.trim(),
      description: newDescription.trim() || "Live broadcast by " + currentStudent.fullName,
      category: newCategory,
      host: currentStudent,
      viewerCount: 1,
      isLive: true,
      startedAt: "Just now",
      thumbnailUrl:
        "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=800&q=80",
      tags: ["StudentStage", newCategory.split(" ")[0]],
      allowQnA: true,
      activeQuestionsCount: 0,
      totalLikes: 1,
    });

    setShowCreateModal(false);
    setNewTitle("");
    setNewDescription("");
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Hero Spotlight Banner */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-obsidian-900 via-obsidian-800 to-obsidian-950 border border-obsidian-700/80 shadow-2xl p-6 sm:p-8">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gold-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold-500/10 border border-gold-500/30 text-xs font-bold text-gold-300">
            <Sparkles className="w-3.5 h-3.5 text-gold-400" />
            <span>Campus Live Stages &bull; Kisii National Polytechnic</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-black text-zinc-100 tracking-tight leading-tight">
            Every Student Voice.{" "}
            <span className="bg-gradient-to-r from-gold-400 to-amber-300 bg-clip-text text-transparent">
              Live on Stage.
            </span>
          </h1>

          <p className="text-sm text-zinc-400 leading-relaxed">
            Broadcast lectures, student debates, coding demo days, DJ sets, or fellowships.
            Interact with live student chat, upvote stage questions, and launch broadcasts with our built-in video mixer studio.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              onClick={() => setShowCreateModal(true)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gold-500 text-obsidian-950 font-bold text-xs sm:text-sm shadow-lg shadow-gold-500/25 hover:bg-gold-400 transition transform active:scale-95"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Create Live Stage</span>
            </button>

            <button
              onClick={onGoLive}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-obsidian-900 border border-obsidian-700 hover:border-obsidian-600 text-zinc-200 font-semibold text-xs sm:text-sm transition"
            >
              <Video className="w-4 h-4 text-red-500" />
              <span>Open Broadcaster Studio</span>
            </button>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Categories */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
                selectedCategory === cat
                  ? "bg-gold-500 text-obsidian-950 shadow-md shadow-gold-500/20"
                  : "bg-obsidian-900 border border-obsidian-800 text-zinc-400 hover:text-zinc-200 hover:bg-obsidian-800"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search stages or speakers..."
            className="w-full bg-obsidian-900 border border-obsidian-800 rounded-xl pl-9 pr-4 py-2 text-xs text-zinc-200 placeholder-zinc-400 focus:outline-none focus:border-gold-500"
          />
        </div>
      </div>

      {/* Stages Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredStages.map((stage) => (
          <div
            key={stage.id}
            onClick={() => onSelectStage(stage)}
            className="group relative bg-obsidian-900 border border-obsidian-800/80 hover:border-gold-500/40 rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl hover:shadow-gold-500/10 transition-all duration-300 flex flex-col cursor-pointer"
          >
            {/* Thumbnail Box */}
            <div className="relative aspect-video w-full overflow-hidden bg-obsidian-950">
              <img
                src={stage.thumbnailUrl}
                alt={stage.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 filter brightness-90 group-hover:brightness-100"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-obsidian-950 via-transparent to-transparent opacity-80" />

              {/* Badges on Thumbnail */}
              <div className="absolute top-3 left-3 flex items-center gap-2">
                <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-red-600 text-white shadow-md animate-pulse">
                  <Radio className="w-3 h-3" />
                  LIVE
                </span>
                <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-obsidian-950/80 backdrop-blur-md text-zinc-300 border border-white/10">
                  {stage.startedAt}
                </span>
              </div>

              <div className="absolute top-3 right-3 flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-obsidian-950/80 backdrop-blur-md text-gold-300 border border-white/10">
                <Users className="w-3.5 h-3.5 text-gold-400" />
                <span>{stage.viewerCount}</span>
              </div>

              {/* Category Tag overlay */}
              <div className="absolute bottom-3 left-3">
                <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-gold-500/20 text-gold-300 border border-gold-500/40 backdrop-blur-sm">
                  {stage.category}
                </span>
              </div>
            </div>

            {/* Stage Info Body */}
            <div className="p-4 flex-1 flex flex-col justify-between">
              <div>
                <h3 className="font-bold text-sm text-zinc-100 group-hover:text-gold-300 transition-colors line-clamp-2 leading-snug">
                  {stage.title}
                </h3>
                <p className="text-xs text-zinc-400 mt-1 line-clamp-2 leading-relaxed">
                  {stage.description}
                </p>
              </div>

              {/* Speaker / Host Footer */}
              <div className="mt-4 pt-3 border-t border-obsidian-800/80 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <img
                    src={stage.host.avatar}
                    alt={stage.host.fullName}
                    className="w-8 h-8 rounded-lg object-cover border border-gold-500/40"
                  />
                  <div>
                    <div className="text-xs font-bold text-zinc-200">{stage.host.fullName}</div>
                    <div className="text-[10px] text-zinc-400">{stage.host.course}</div>
                  </div>
                </div>

                <div className="flex items-center gap-1 text-[11px] font-semibold text-rose-400">
                  <Flame className="w-3.5 h-3.5" />
                  <span>{stage.totalLikes}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredStages.length === 0 && (
        <div className="text-center py-16 bg-obsidian-900/50 rounded-2xl border border-obsidian-800">
          <Tv className="w-12 h-12 text-zinc-600 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-zinc-300">No Live Stages in this category right now</h3>
          <p className="text-xs text-zinc-500 mt-1">Be the first to step up and broadcast to your campus!</p>
          <button
            onClick={() => setShowCreateModal(true)}
            className="mt-4 px-4 py-2 rounded-xl bg-gold-500 text-obsidian-950 font-bold text-xs"
          >
            Create a Stage Now
          </button>
        </div>
      )}

      {/* Create Stage Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-obsidian-900 border border-obsidian-700 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h2 className="text-lg font-bold text-zinc-100 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-gold-400" />
              <span>Launch a Campus Live Stage</span>
            </h2>

            <form onSubmit={handleCreateSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">
                  Stage Title
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Web3 Smart Contract Demo & Live Q&A"
                  className="w-full bg-obsidian-950 border border-obsidian-700 rounded-xl px-3 py-2 text-xs text-zinc-100 focus:outline-none focus:border-gold-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">
                  Category
                </label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as StageCategory)}
                  className="w-full bg-obsidian-950 border border-obsidian-700 rounded-xl px-3 py-2 text-xs text-zinc-100 focus:outline-none focus:border-gold-500"
                >
                  <option value="Tech & Innovation">Tech & Innovation</option>
                  <option value="Campus Debates & Politics">Campus Debates & Politics</option>
                  <option value="Entertainment & Music">Entertainment & Music</option>
                  <option value="Study & Academic Help">Study & Academic Help</option>
                  <option value="Fellowship & Faith">Fellowship & Faith</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">
                  Description / Topic
                </label>
                <textarea
                  rows={3}
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Describe what you will present or discuss on stage..."
                  className="w-full bg-obsidian-950 border border-obsidian-700 rounded-xl px-3 py-2 text-xs text-zinc-100 focus:outline-none focus:border-gold-500"
                />
              </div>

              <div className="p-3 bg-obsidian-950 rounded-xl border border-obsidian-800 text-xs text-zinc-400">
                <span className="font-semibold text-zinc-200">Broadcaster Host:</span> {currentStudent.fullName} ({currentStudent.course})
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-zinc-400 hover:bg-obsidian-800 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-gold-500 text-obsidian-950 font-bold text-xs shadow-md shadow-gold-500/20 hover:bg-gold-400 transition"
                >
                  Go Live Now
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
