import { useState } from "react";
import { ProjectorWindow } from "./components/ProjectorWindow";
import { StudioDashboard } from "./components/StudioDashboard";
import { GuestCallWindow } from "./components/GuestCallWindow";
import { StudentHeader, NavTab } from "./components/student/StudentHeader";
import { LiveStagesHub } from "./components/student/LiveStagesHub";
import { StageWatchRoom } from "./components/student/StageWatchRoom";
import { CampusSquareFeed } from "./components/student/CampusSquareFeed";
import { CampusClubsView } from "./components/student/CampusClubsView";
import { StudentProfileView } from "./components/student/StudentProfileView";
import { StudentSocialStore } from "./stores/studentSocialStore";
import { CampusClub, CampusPost, LiveStage, StudentProfile } from "./types/studentSocial";

export function App() {
  const params = new URLSearchParams(window.location.search);
  const isProjectorView = params.get("view") === "projector";
  const isGuestCall = params.get("call") === "guest";

  // Dedicated secondary projector output window (?view=projector)
  if (isProjectorView) {
    return <ProjectorWindow />;
  }

  // Dedicated vMix-style Guest Call view (?call=guest)
  if (isGuestCall) {
    return <GuestCallWindow />;
  }

  // Primary mode: JUKWAA LIVE Studio & Projection (vMix + ProPresenter)
  return <MainApp />;
}

function MainApp() {
  const [currentMode, setCurrentMode] = useState<"studio" | "community">("studio");
  const [activeTab, setActiveTab] = useState<NavTab>("stages");
  const [selectedStage, setSelectedStage] = useState<LiveStage | null>(null);

  const [currentStudent, setCurrentStudent] = useState<StudentProfile>(() =>
    StudentSocialStore.getCurrentStudent()
  );

  const [stages, setStages] = useState<LiveStage[]>(() =>
    StudentSocialStore.getStages()
  );

  const [posts, setPosts] = useState<CampusPost[]>(() =>
    StudentSocialStore.getPosts()
  );

  const [clubs, setClubs] = useState<CampusClub[]>(() =>
    StudentSocialStore.getClubs()
  );

  // If in Studio & Projection mode (Default):
  if (currentMode === "studio") {
    return (
      <StudioDashboard
        onExitStudio={() => setCurrentMode("community")}
      />
    );
  }

  /* ── Student persona switch ── */
  const handleSwitchStudent = (student: StudentProfile) => {
    setCurrentStudent(student);
    StudentSocialStore.setCurrentStudent(student);
  };

  /* ── Profile update ── */
  const handleUpdateStudent = (updated: StudentProfile) => {
    setCurrentStudent(updated);
    StudentSocialStore.setCurrentStudent(updated);
  };

  /* ── Stage interactions ── */
  const handleSelectStage = (stage: LiveStage) => {
    setSelectedStage(stage);
    setActiveTab("stages");
  };

  const handleCreateStage = (stageData: Partial<LiveStage>) => {
    const newStage: LiveStage = {
      id: "stage-" + Date.now(),
      title: stageData.title ?? "Live Church & Campus Stage",
      description: stageData.description ?? "",
      category: stageData.category ?? "Fellowship & Faith",
      host: currentStudent,
      viewerCount: 1,
      isLive: true,
      startedAt: "Just now",
      thumbnailUrl:
        stageData.thumbnailUrl ??
        "https://images.unsplash.com/photo-1510915361894-db8b60106cb1?auto=format&fit=crop&w=800&q=80",
      tags: stageData.tags ?? ["ChurchStage", "WorshipLive"],
      allowQnA: true,
      activeQuestionsCount: 0,
      totalLikes: 1,
    };
    const next = [newStage, ...stages];
    setStages(next);
    StudentSocialStore.saveStages(next);
    setSelectedStage(newStage);
  };

  /* ── Post interactions ── */
  const handleAddPost = (newPost: CampusPost) => {
    const next = [newPost, ...posts];
    setPosts(next);
    StudentSocialStore.savePosts(next);
  };

  const handleLikePost = (postId: string) => {
    const next = posts.map((p) => {
      if (p.id !== postId) return p;
      const liked = !p.isLikedByUser;
      return { ...p, isLikedByUser: liked, likesCount: liked ? p.likesCount + 1 : p.likesCount - 1 };
    });
    setPosts(next);
    StudentSocialStore.savePosts(next);
  };

  const handleVotePoll = (postId: string, optionId: string) => {
    const next = posts.map((p) => {
      if (p.id !== postId || !p.poll) return p;
      const prev = p.poll.userVotedOptionId;
      if (prev === optionId) return p;
      const updatedOptions = p.poll.options.map((opt) => {
        if (opt.id === optionId) return { ...opt, votes: opt.votes + 1 };
        if (opt.id === prev) return { ...opt, votes: Math.max(0, opt.votes - 1) };
        return opt;
      });
      return { ...p, poll: { ...p.poll, options: updatedOptions, userVotedOptionId: optionId } };
    });
    setPosts(next);
    StudentSocialStore.savePosts(next);
  };

  const handleAddComment = (postId: string, text: string) => {
    const next = posts.map((p) => {
      if (p.id !== postId) return p;
      const comment = {
        id: "c-" + Date.now(),
        author: currentStudent,
        text,
        createdAt: "Just now",
        likesCount: 0,
      };
      return { ...p, commentsCount: p.commentsCount + 1, comments: [...p.comments, comment] };
    });
    setPosts(next);
    StudentSocialStore.savePosts(next);
  };

  /* ── Club interactions ── */
  const handleToggleJoinClub = (clubId: string) => {
    const next = clubs.map((c) => {
      if (c.id !== clubId) return c;
      const joined = !c.isJoinedByUser;
      return { ...c, isJoinedByUser: joined, membersCount: joined ? c.membersCount + 1 : c.membersCount - 1 };
    });
    setClubs(next);
    StudentSocialStore.saveClubs(next);
  };

  return (
    <div className="min-h-screen bg-obsidian-950 text-zinc-100 flex flex-col font-sans selection:bg-gold-500/30 selection:text-gold-300">
      <StudentHeader
        activeTab={activeTab}
        onSelectTab={(tab) => {
          if (tab === "studio") {
            setCurrentMode("studio");
          } else {
            setActiveTab(tab);
            if (tab !== "stages") setSelectedStage(null);
          }
        }}
        currentStudent={currentStudent}
        onSwitchStudent={handleSwitchStudent}
        activeLiveCount={stages.filter((s) => s.isLive).length}
      />

      <main className="flex-1">
        {/* ── LIVE STAGES TAB ── */}
        {activeTab === "stages" && (
          selectedStage ? (
            <StageWatchRoom
              stage={selectedStage}
              currentStudent={currentStudent}
              onBack={() => setSelectedStage(null)}
              onEnterStudio={() => setCurrentMode("studio")}
            />
          ) : (
            <LiveStagesHub
              stages={stages}
              currentStudent={currentStudent}
              onSelectStage={handleSelectStage}
              onGoLive={() => setCurrentMode("studio")}
              onCreateStage={handleCreateStage}
            />
          )
        )}

        {/* ── CAMPUS FEED TAB ── */}
        {activeTab === "feed" && (
          <CampusSquareFeed
            posts={posts}
            currentStudent={currentStudent}
            stages={stages}
            onSelectStage={handleSelectStage}
            onAddPost={handleAddPost}
            onLikePost={handleLikePost}
            onVotePoll={handleVotePoll}
            onAddComment={handleAddComment}
          />
        )}

        {/* ── CLUBS TAB ── */}
        {activeTab === "clubs" && (
          <CampusClubsView
            clubs={clubs}
            currentStudent={currentStudent}
            onToggleJoinClub={handleToggleJoinClub}
            onOpenLiveStages={() => {
              setActiveTab("stages");
              setSelectedStage(null);
            }}
          />
        )}

        {/* ── PROFILE TAB ── */}
        {activeTab === "profile" && (
          <StudentProfileView
            student={currentStudent}
            posts={posts}
            stages={stages}
            clubs={clubs}
            onUpdateStudent={handleUpdateStudent}
            onSelectStage={handleSelectStage}
          />
        )}
      </main>
    </div>
  );
}

export default App;
