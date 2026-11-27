import React, { useState } from "react";
import {
  Award,
  CheckCircle,
  Edit3,
  GraduationCap,
  Heart,
  MessageSquare,
  Radio,
  Save,
  Users,
} from "lucide-react";
import { CampusClub, CampusPost, LiveStage, StudentCourse, StudentProfile } from "../../types/studentSocial";

interface StudentProfileViewProps {
  student: StudentProfile;
  stages: LiveStage[];
  posts: CampusPost[];
  clubs: CampusClub[];
  onUpdateStudent: (updated: StudentProfile) => void;
  onSelectStage: (stage: LiveStage) => void;
}

const COURSES: StudentCourse[] = [
  "Computer Science",
  "Information Communication Technology",
  "Cyber Security",
  "Electrical Engineering",
  "Business Administration",
  "Journalism & Mass Media",
  "Civil Engineering",
  "Hospitality & Tourism",
];

export const StudentProfileView: React.FC<StudentProfileViewProps> = ({
  student,
  stages,
  posts,
  clubs,
  onUpdateStudent,
  onSelectStage,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState<"stages" | "posts" | "clubs">("stages");

  const [editName, setEditName] = useState(student.fullName);
  const [editBio, setEditBio] = useState(student.bio);
  const [editCourse, setEditCourse] = useState<StudentCourse>(student.course);
  const [editDepartment, setEditDepartment] = useState(student.department);
  const [editAdmNo, setEditAdmNo] = useState(student.admissionNo);

  const myStages = stages.filter((s) => s.host.id === student.id);
  const myPosts = posts.filter((p) => p.author.id === student.id);
  const myClubs = clubs.filter((c) => c.isJoinedByUser);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: StudentProfile = {
      ...student,
      fullName: editName.trim() || student.fullName,
      bio: editBio.trim() || student.bio,
      course: editCourse,
      department: editDepartment.trim() || student.department,
      admissionNo: editAdmNo.trim() || student.admissionNo,
    };
    onUpdateStudent(updated);
    setIsEditing(false);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Student ID Card / Hero Header */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-obsidian-900 via-obsidian-850 to-obsidian-950 border-2 border-gold-500/30 shadow-2xl p-6 sm:p-8">
        <div className="absolute top-0 right-0 w-80 h-80 bg-gold-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Card Header Strip */}
        <div className="flex flex-wrap items-center justify-between pb-4 mb-6 border-b border-obsidian-800 gap-2">
          <div className="flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-gold-400" />
            <span className="text-xs font-black tracking-widest uppercase text-zinc-300">
              {student.institution} &bull; STUDENT PROFILE
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              <CheckCircle className="w-3 h-3" />
              Verified Student
            </span>
            <button
              onClick={() => setIsEditing(!isEditing)}
              className="flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold bg-obsidian-800 hover:bg-obsidian-700 text-zinc-200 border border-obsidian-700 transition"
            >
              <Edit3 className="w-3.5 h-3.5 text-gold-400" />
              <span>{isEditing ? "Cancel" : "Edit Bio"}</span>
            </button>
          </div>
        </div>

        {/* Profile Info */}
        {!isEditing ? (
          <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
            <div className="relative">
              <img
                src={student.avatar}
                alt={student.fullName}
                className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover border-2 border-gold-500 shadow-xl"
              />
              <span className="absolute -bottom-2 -right-2 px-2 py-0.5 rounded-md text-[10px] font-black uppercase bg-gold-500 text-obsidian-950 shadow">
                {student.yearOfStudy}
              </span>
            </div>

            <div className="flex-1 space-y-2">
              <div>
                <h1 className="text-2xl sm:text-3xl font-black text-zinc-100 flex items-center gap-2">
                  <span>{student.fullName}</span>
                </h1>
                <p className="text-sm font-semibold text-gold-400 flex items-center gap-2 mt-0.5">
                  <span>{student.course}</span>
                  <span className="text-zinc-600">&bull;</span>
                  <span className="font-mono text-zinc-300 text-xs bg-obsidian-950 px-2 py-0.5 rounded border border-obsidian-800">
                    {student.admissionNo}
                  </span>
                </p>
                <p className="text-xs text-zinc-400">{student.department}</p>
              </div>

              <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed max-w-2xl pt-1">
                {student.bio}
              </p>

              {/* Badges */}
              <div className="flex flex-wrap gap-1.5 pt-2">
                {student.badges.map((b) => (
                  <span
                    key={b}
                    className="flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-xs font-bold bg-gold-500/15 text-gold-300 border border-gold-500/30"
                  >
                    <Award className="w-3 h-3 text-gold-400" />
                    <span>{b}</span>
                  </span>
                ))}
              </div>
            </div>

            {/* Stats Column */}
            <div className="flex sm:flex-col justify-around gap-4 bg-obsidian-950/80 p-4 rounded-2xl border border-obsidian-800 w-full md:w-auto">
              <div className="text-center">
                <div className="text-lg font-black text-gold-400">{student.followersCount}</div>
                <div className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">
                  Followers
                </div>
              </div>
              <div className="text-center">
                <div className="text-lg font-black text-zinc-200">{myStages.length}</div>
                <div className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">
                  Stages
                </div>
              </div>
              <div className="text-center">
                <div className="text-lg font-black text-zinc-200">{myPosts.length}</div>
                <div className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">
                  Posts
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Profile Edit Form */
          <form onSubmit={handleSaveProfile} className="space-y-4 max-w-xl">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full bg-obsidian-950 border border-obsidian-700 rounded-xl px-3 py-2 text-xs text-zinc-100 focus:outline-none focus:border-gold-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">
                  Admission Number
                </label>
                <input
                  type="text"
                  value={editAdmNo}
                  onChange={(e) => setEditAdmNo(e.target.value)}
                  className="w-full bg-obsidian-950 border border-obsidian-700 rounded-xl px-3 py-2 text-xs font-mono text-zinc-100 focus:outline-none focus:border-gold-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Course</label>
                <select
                  value={editCourse}
                  onChange={(e) => setEditCourse(e.target.value as StudentCourse)}
                  className="w-full bg-obsidian-950 border border-obsidian-700 rounded-xl px-3 py-2 text-xs text-zinc-100 focus:outline-none focus:border-gold-500"
                >
                  {COURSES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">
                  Department
                </label>
                <input
                  type="text"
                  value={editDepartment}
                  onChange={(e) => setEditDepartment(e.target.value)}
                  className="w-full bg-obsidian-950 border border-obsidian-700 rounded-xl px-3 py-2 text-xs text-zinc-100 focus:outline-none focus:border-gold-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1">Bio</label>
              <textarea
                rows={3}
                value={editBio}
                onChange={(e) => setEditBio(e.target.value)}
                className="w-full bg-obsidian-950 border border-obsidian-700 rounded-xl px-3 py-2 text-xs text-zinc-100 focus:outline-none focus:border-gold-500"
              />
            </div>

            <div className="flex gap-2 justify-end">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-zinc-400 hover:bg-obsidian-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gold-500 text-obsidian-950 font-bold text-xs shadow-md shadow-gold-500/20"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Profile</span>
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Profile Activity Tabs */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 border-b border-obsidian-800 pb-2">
          <button
            onClick={() => setActiveTab("stages")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
              activeTab === "stages"
                ? "bg-gold-500 text-obsidian-950"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <Radio className="w-3.5 h-3.5" />
            <span>My Live Stages ({myStages.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("posts")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
              activeTab === "posts"
                ? "bg-gold-500 text-obsidian-950"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>My Campus Posts ({myPosts.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("clubs")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
              activeTab === "clubs"
                ? "bg-gold-500 text-obsidian-950"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Joined Clubs ({myClubs.length})</span>
          </button>
        </div>

        {/* Tab 1: Stages */}
        {activeTab === "stages" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {myStages.length === 0 ? (
              <div className="col-span-full py-12 text-center text-zinc-500 text-xs bg-obsidian-900 rounded-2xl border border-obsidian-800">
                You haven't hosted any Live Stages yet. Step up to the stage and broadcast!
              </div>
            ) : (
              myStages.map((st) => (
                <div
                  key={st.id}
                  onClick={() => onSelectStage(st)}
                  className="p-3 bg-obsidian-900 border border-obsidian-800 rounded-2xl flex gap-3 cursor-pointer hover:border-gold-500/40 transition"
                >
                  <img
                    src={st.thumbnailUrl}
                    alt={st.title}
                    className="w-24 h-20 rounded-xl object-cover"
                  />
                  <div className="flex-1 min-w-0">
                    <span className="text-[10px] font-bold text-gold-400 uppercase">
                      {st.category}
                    </span>
                    <h3 className="text-xs font-bold text-zinc-200 truncate mt-0.5">
                      {st.title}
                    </h3>
                    <p className="text-[11px] text-zinc-400 line-clamp-2 mt-1">
                      {st.description}
                    </p>
                    <div className="mt-2 text-[10px] text-zinc-500 flex items-center gap-2">
                      <span>{st.viewerCount} views</span>
                      <span>&bull;</span>
                      <span>{st.totalLikes} cheers</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Tab 2: Posts */}
        {activeTab === "posts" && (
          <div className="space-y-3">
            {myPosts.length === 0 ? (
              <div className="py-12 text-center text-zinc-500 text-xs bg-obsidian-900 rounded-2xl border border-obsidian-800">
                You haven't published any campus posts yet.
              </div>
            ) : (
              myPosts.map((p) => (
                <div
                  key={p.id}
                  className="p-4 bg-obsidian-900 border border-obsidian-800 rounded-2xl space-y-2 text-xs"
                >
                  <div className="flex justify-between text-[11px] text-zinc-400">
                    <span className="font-bold text-gold-400">{p.category}</span>
                    <span>{p.createdAt}</span>
                  </div>
                  <p className="text-zinc-200 leading-relaxed">{p.content}</p>
                  <div className="flex items-center gap-3 text-zinc-400 pt-1 text-[11px]">
                    <span className="flex items-center gap-1">
                      <Heart className="w-3.5 h-3.5 text-rose-500" />
                      {p.likesCount}
                    </span>
                    <span className="flex items-center gap-1">
                      <MessageSquare className="w-3.5 h-3.5" />
                      {p.comments.length}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Tab 3: Clubs */}
        {activeTab === "clubs" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {myClubs.map((club) => (
              <div
                key={club.id}
                className="p-4 bg-obsidian-900 border border-obsidian-800 rounded-2xl flex items-center gap-3.5"
              >
                <img
                  src={club.avatarUrl}
                  alt={club.name}
                  className="w-12 h-12 rounded-xl object-cover"
                />
                <div>
                  <h4 className="text-xs font-bold text-zinc-200">{club.name}</h4>
                  <p className="text-[11px] text-gold-400 font-medium">{club.category}</p>
                  <p className="text-[10px] text-zinc-400 mt-0.5">{club.tagline}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
