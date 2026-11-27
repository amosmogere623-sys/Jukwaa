import React, { useState } from "react";
import {
  BarChart2,
  Heart,
  MessageCircle,
  Radio,
  Send,
  Share2,
  TrendingUp,
} from "lucide-react";
import {
  CampusPost,
  LiveStage,
  PostCategory,
  StudentProfile,
} from "../../types/studentSocial";

interface CampusSquareFeedProps {
  posts: CampusPost[];
  currentStudent: StudentProfile;
  stages: LiveStage[];
  onSelectStage: (stage: LiveStage) => void;
  onAddPost: (newPost: CampusPost) => void;
  onLikePost: (postId: string) => void;
  onVotePoll: (postId: string, optionId: string) => void;
  onAddComment: (postId: string, commentText: string) => void;
}

const CATEGORIES: ("All" | PostCategory)[] = [
  "All",
  "Campus Buzz",
  "Tech & Hacks",
  "Academic Help",
  "Events & Stages",
  "Lost & Found",
];

export const CampusSquareFeed: React.FC<CampusSquareFeedProps> = ({
  posts,
  currentStudent,
  stages,
  onSelectStage,
  onAddPost,
  onLikePost,
  onVotePoll,
  onAddComment,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<"All" | PostCategory>("All");
  const [postContent, setPostContent] = useState("");
  const [postCategory, setPostCategory] = useState<PostCategory>("Campus Buzz");
  const [postTag, setPostTag] = useState("");
  const [showPollCreator, setShowPollCreator] = useState(false);
  const [pollQuestion, setPollQuestion] = useState("");
  const [pollOptions, setPollOptions] = useState<string[]>(["", ""]);
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});
  const [activeCommentsPostId, setActiveCommentsPostId] = useState<string | null>(null);
  const [sharedToastPostId, setSharedToastPostId] = useState<string | null>(null);

  const filteredPosts = posts.filter(
    (p) => selectedCategory === "All" || p.category === selectedCategory
  );

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!postContent.trim()) return;

    let pollData = undefined;
    if (showPollCreator && pollQuestion.trim() && pollOptions.filter((o) => o.trim()).length >= 2) {
      pollData = {
        question: pollQuestion.trim(),
        options: pollOptions
          .filter((o) => o.trim())
          .map((text, idx) => ({
            id: `opt-${Date.now()}-${idx}`,
            text: text.trim(),
            votes: 0,
          })),
      };
    }

    const tags = postTag
      .split(" ")
      .map((t) => t.replace("#", "").trim())
      .filter(Boolean);

    const newPost: CampusPost = {
      id: "post-" + Date.now(),
      author: currentStudent,
      content: postContent.trim(),
      category: postCategory,
      tags: tags.length ? tags : ["CampusPulse"],
      poll: pollData,
      likesCount: 0,
      isLikedByUser: false,
      commentsCount: 0,
      sharesCount: 0,
      comments: [],
      createdAt: "Just now",
    };

    onAddPost(newPost);
    setPostContent("");
    setPostTag("");
    setShowPollCreator(false);
    setPollQuestion("");
    setPollOptions(["", ""]);
  };

  const handleCommentSubmit = (postId: string) => {
    const text = commentInputs[postId]?.trim();
    if (!text) return;
    onAddComment(postId, text);
    setCommentInputs((prev) => ({ ...prev, [postId]: "" }));
  };

  const handleShare = (postId: string) => {
    navigator.clipboard?.writeText(window.location.href);
    setSharedToastPostId(postId);
    setTimeout(() => setSharedToastPostId(null), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left & Center Columns: Feed (2 Columns) */}
        <div className="lg:col-span-2 space-y-5">
          {/* Create Post Box */}
          <div className="bg-obsidian-900 border border-obsidian-800 rounded-2xl p-4 sm:p-5 shadow-xl">
            <div className="flex items-start gap-3">
              <img
                src={currentStudent.avatar}
                alt={currentStudent.fullName}
                className="w-10 h-10 rounded-xl object-cover border border-gold-500/50"
              />
              <div className="flex-1">
                <textarea
                  rows={showPollCreator ? 2 : 3}
                  value={postContent}
                  onChange={(e) => setPostContent(e.target.value)}
                  placeholder={`Share campus buzz, academic questions, or announcements, ${currentStudent.fullName.split(" ")[0]}...`}
                  className="w-full bg-obsidian-950/80 border border-obsidian-800 rounded-xl p-3 text-xs sm:text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-gold-500 transition resize-none"
                />

                {/* Poll Creator Section */}
                {showPollCreator && (
                  <div className="mt-3 p-3 bg-obsidian-950 rounded-xl border border-obsidian-800 space-y-2">
                    <input
                      type="text"
                      value={pollQuestion}
                      onChange={(e) => setPollQuestion(e.target.value)}
                      placeholder="Ask a campus poll question..."
                      className="w-full bg-obsidian-900 border border-obsidian-750 rounded-lg px-3 py-1.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-gold-500"
                    />
                    <div className="space-y-1.5">
                      {pollOptions.map((opt, idx) => (
                        <input
                          key={idx}
                          type="text"
                          value={opt}
                          onChange={(e) => {
                            const updated = [...pollOptions];
                            updated[idx] = e.target.value;
                            setPollOptions(updated);
                          }}
                          placeholder={`Option ${idx + 1}`}
                          className="w-full bg-obsidian-900 border border-obsidian-750 rounded-lg px-3 py-1.5 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-gold-500"
                        />
                      ))}
                    </div>
                    {pollOptions.length < 4 && (
                      <button
                        type="button"
                        onClick={() => setPollOptions([...pollOptions, ""])}
                        className="text-[11px] text-gold-400 font-bold hover:underline"
                      >
                        + Add another option
                      </button>
                    )}
                  </div>
                )}

                {/* Post Options & Submit */}
                <div className="flex flex-wrap items-center justify-between gap-3 mt-3 pt-3 border-t border-obsidian-800/80">
                  <div className="flex items-center gap-2">
                    <select
                      value={postCategory}
                      onChange={(e) => setPostCategory(e.target.value as PostCategory)}
                      className="bg-obsidian-950 border border-obsidian-800 rounded-lg px-2.5 py-1 text-xs text-gold-400 font-semibold focus:outline-none"
                    >
                      <option value="Campus Buzz">Campus Buzz</option>
                      <option value="Tech & Hacks">Tech & Hacks</option>
                      <option value="Academic Help">Academic Help</option>
                      <option value="Events & Stages">Events & Stages</option>
                      <option value="Lost & Found">Lost & Found</option>
                    </select>

                    <button
                      type="button"
                      onClick={() => setShowPollCreator(!showPollCreator)}
                      className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold border transition ${
                        showPollCreator
                          ? "bg-gold-500/20 text-gold-300 border-gold-500/40"
                          : "bg-obsidian-950 text-zinc-400 border-obsidian-800 hover:text-zinc-200"
                      }`}
                    >
                      <BarChart2 className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Poll</span>
                    </button>
                  </div>

                  <button
                    onClick={handleCreatePost}
                    disabled={!postContent.trim()}
                    className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-gold-500 hover:bg-gold-400 disabled:opacity-40 text-obsidian-950 font-bold text-xs shadow-md shadow-gold-500/20 transition active:scale-95"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Post to Campus</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Filter Categories */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
                  selectedCategory === cat
                    ? "bg-gold-500 text-obsidian-950 shadow-md shadow-gold-500/20"
                    : "bg-obsidian-900 border border-obsidian-800 text-zinc-400 hover:text-zinc-200"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Posts List */}
          <div className="space-y-4">
            {filteredPosts.map((post) => {
              const associatedStage = post.associatedStageId
                ? stages.find((s) => s.id === post.associatedStageId)
                : null;

              const totalPollVotes = post.poll?.options.reduce((acc, o) => acc + o.votes, 0) || 0;

              return (
                <div
                  key={post.id}
                  className="bg-obsidian-900 border border-obsidian-800/80 rounded-2xl p-4 sm:p-5 shadow-lg space-y-3"
                >
                  {/* Author Header */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={post.author.avatar}
                        alt={post.author.fullName}
                        className="w-10 h-10 rounded-xl object-cover border border-gold-500/40"
                      />
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-xs sm:text-sm text-zinc-100">
                            {post.author.fullName}
                          </span>
                          <span className="text-[10px] text-zinc-400 font-mono">
                            {post.author.admissionNo}
                          </span>
                        </div>
                        <div className="text-[11px] text-gold-400 font-medium">
                          {post.author.course} &bull; {post.author.yearOfStudy}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-obsidian-800 text-zinc-300 border border-obsidian-700">
                        {post.category}
                      </span>
                      <span className="text-[10px] text-zinc-500">{post.createdAt}</span>
                    </div>
                  </div>

                  {/* Post Content */}
                  <p className="text-xs sm:text-sm text-zinc-200 leading-relaxed whitespace-pre-line">
                    {post.content}
                  </p>

                  {/* Optional Image */}
                  {post.imageUrl && (
                    <div className="rounded-xl overflow-hidden border border-obsidian-800 aspect-video max-h-80">
                      <img
                        src={post.imageUrl}
                        alt="Post media"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  {/* Interactive Poll */}
                  {post.poll && (
                    <div className="p-3.5 bg-obsidian-950 rounded-xl border border-obsidian-800 space-y-2">
                      <p className="text-xs font-bold text-zinc-200 flex items-center gap-1.5">
                        <BarChart2 className="w-3.5 h-3.5 text-gold-400" />
                        <span>{post.poll.question}</span>
                      </p>
                      <div className="space-y-1.5">
                        {post.poll.options.map((opt) => {
                          const percent =
                            totalPollVotes > 0 ? Math.round((opt.votes / totalPollVotes) * 100) : 0;
                          const isVoted = post.poll?.userVotedOptionId === opt.id;

                          return (
                            <button
                              key={opt.id}
                              onClick={() => onVotePoll(post.id, opt.id)}
                              className={`relative w-full text-left p-2 rounded-lg text-xs font-semibold overflow-hidden border transition ${
                                isVoted
                                  ? "border-gold-500 bg-gold-500/10 text-gold-300"
                                  : "border-obsidian-800 bg-obsidian-900 text-zinc-300 hover:border-obsidian-700"
                              }`}
                            >
                              <div
                                style={{ width: `${percent}%` }}
                                className={`absolute left-0 top-0 bottom-0 ${
                                  isVoted ? "bg-gold-500/20" : "bg-obsidian-800/60"
                                } transition-all duration-500`}
                              />
                              <div className="relative flex items-center justify-between z-10 px-1">
                                <span>{opt.text}</span>
                                <span className="text-[11px] font-mono text-zinc-400">
                                  {percent}% ({opt.votes})
                                </span>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                      <div className="text-[10px] text-zinc-500 text-right">
                        {totalPollVotes} student votes
                      </div>
                    </div>
                  )}

                  {/* Associated Live Stage Callout */}
                  {associatedStage && (
                    <div
                      onClick={() => onSelectStage(associatedStage)}
                      className="p-3 rounded-xl bg-gradient-to-r from-red-950/30 via-obsidian-950 to-amber-950/20 border border-red-500/30 flex items-center justify-between cursor-pointer hover:border-red-500/60 transition group"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-3 w-3 relative">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                          <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500" />
                        </span>
                        <div>
                          <div className="text-xs font-bold text-zinc-100 group-hover:text-gold-300 transition">
                            Watch Live: {associatedStage.title}
                          </div>
                          <div className="text-[10px] text-zinc-400">
                            {associatedStage.viewerCount} students tuning in right now
                          </div>
                        </div>
                      </div>
                      <span className="px-2.5 py-1 rounded-lg bg-red-600 text-white font-bold text-xs">
                        Tune In
                      </span>
                    </div>
                  )}

                  {/* Tags */}
                  {post.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {post.tags.map((t) => (
                        <span key={t} className="text-[11px] font-mono text-zinc-500 hover:text-gold-400 cursor-pointer">
                          #{t}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Action Bar (Likes, Comments, Share) */}
                  <div className="flex items-center justify-between pt-2 border-t border-obsidian-800/80">
                    <div className="flex items-center gap-4">
                      {/* Like Button */}
                      <button
                        onClick={() => onLikePost(post.id)}
                        className={`flex items-center gap-1.5 text-xs font-semibold transition ${
                          post.isLikedByUser
                            ? "text-rose-500 fill-rose-500"
                            : "text-zinc-400 hover:text-rose-400"
                        }`}
                      >
                        <Heart className={`w-4 h-4 ${post.isLikedByUser ? "fill-rose-500" : ""}`} />
                        <span>{post.likesCount}</span>
                      </button>

                      {/* Comment Toggle */}
                      <button
                        onClick={() =>
                          setActiveCommentsPostId(
                            activeCommentsPostId === post.id ? null : post.id
                          )
                        }
                        className="flex items-center gap-1.5 text-xs font-semibold text-zinc-400 hover:text-gold-400 transition"
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>{post.comments.length}</span>
                      </button>
                    </div>

                    <button
                      onClick={() => handleShare(post.id)}
                      className="relative text-xs text-zinc-400 hover:text-zinc-200 flex items-center gap-1 transition"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      <span>Share</span>
                      {sharedToastPostId === post.id && (
                        <span className="absolute -top-6 right-0 bg-gold-500 text-obsidian-950 font-bold text-[9px] px-1.5 py-0.5 rounded shadow">
                          Copied!
                        </span>
                      )}
                    </button>
                  </div>

                  {/* Expandable Comments Drawer */}
                  {activeCommentsPostId === post.id && (
                    <div className="pt-3 border-t border-obsidian-800 space-y-2.5">
                      {post.comments.map((c) => (
                        <div key={c.id} className="p-2.5 bg-obsidian-950/70 rounded-xl text-xs space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-zinc-200">{c.author.fullName}</span>
                            <span className="text-[10px] text-zinc-500">{c.createdAt}</span>
                          </div>
                          <p className="text-zinc-300 leading-relaxed">{c.text}</p>
                        </div>
                      ))}

                      {/* Comment Input */}
                      <div className="flex gap-2 pt-1">
                        <input
                          type="text"
                          value={commentInputs[post.id] || ""}
                          onChange={(e) =>
                            setCommentInputs((prev) => ({
                              ...prev,
                              [post.id]: e.target.value,
                            }))
                          }
                          onKeyDown={(e) => {
                            if (e.key === "Enter") handleCommentSubmit(post.id);
                          }}
                          placeholder={`Add a comment as ${currentStudent.fullName}...`}
                          className="flex-1 bg-obsidian-950 border border-obsidian-800 rounded-xl px-3 py-1.5 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-gold-500"
                        />
                        <button
                          onClick={() => handleCommentSubmit(post.id)}
                          className="px-3 py-1.5 rounded-xl bg-gold-500 text-obsidian-950 font-bold text-xs"
                        >
                          Reply
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Trending Campus Topics & Quick Live Stages (1 Column) */}
        <div className="space-y-5">
          {/* Active Live Stages Sidebar Widget */}
          <div className="bg-obsidian-900 border border-obsidian-800 rounded-2xl p-4 shadow-lg space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-zinc-200 uppercase tracking-wider flex items-center gap-1.5">
                <Radio className="w-3.5 h-3.5 text-red-500" />
                <span>Active Live Stages</span>
              </h3>
              <span className="text-[10px] font-bold text-gold-400">{stages.length} live</span>
            </div>

            <div className="space-y-2">
              {stages.slice(0, 3).map((st) => (
                <div
                  key={st.id}
                  onClick={() => onSelectStage(st)}
                  className="p-2.5 rounded-xl bg-obsidian-950 hover:bg-obsidian-800/80 border border-obsidian-800/80 transition cursor-pointer flex items-center gap-2.5"
                >
                  <img
                    src={st.thumbnailUrl}
                    alt={st.title}
                    className="w-12 h-12 rounded-lg object-cover"
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="text-xs font-bold text-zinc-200 truncate">{st.title}</h4>
                    <p className="text-[10px] text-zinc-400">{st.host.fullName}</p>
                    <span className="text-[10px] text-red-400 font-semibold">
                      &bull; {st.viewerCount} watching
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Trending Campus Hashtags */}
          <div className="bg-obsidian-900 border border-obsidian-800 rounded-2xl p-4 shadow-lg space-y-3">
            <h3 className="text-xs font-bold text-zinc-200 uppercase tracking-wider flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5 text-gold-400" />
              <span>Campus Trending Tags</span>
            </h3>

            <div className="space-y-2 text-xs">
              {[
                { tag: "CodeJam2026", posts: "48 posts", category: "Computing & Informatics" },
                { tag: "KNPElections", posts: "124 posts", category: "Student Union" },
                { tag: "Library24Hours", posts: "62 posts", category: "Campus Welfare" },
                { tag: "CyberCTFWalkthrough", posts: "31 posts", category: "Security Guild" },
                { tag: "HostelWiFiUpgrade", posts: "85 posts", category: "Administration" },
              ].map((item) => (
                <div
                  key={item.tag}
                  className="flex items-center justify-between p-2 rounded-lg hover:bg-obsidian-800/60 transition cursor-pointer"
                >
                  <div>
                    <div className="font-bold text-zinc-200 hover:text-gold-400">#{item.tag}</div>
                    <div className="text-[10px] text-zinc-500">{item.category}</div>
                  </div>
                  <span className="text-[10px] text-zinc-400 font-mono">{item.posts}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
