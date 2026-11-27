import React, { useState } from "react";
import {
  Bell,
  ChevronDown,
  Flame,
  GraduationCap,
  MessageSquare,
  Radio,
  Tv,
  User,
  Users,
  Video,
} from "lucide-react";
import { StudentProfile } from "../../types/studentSocial";
import { DEFAULT_STUDENTS } from "../../stores/studentSocialStore";

export type NavTab = "stages" | "feed" | "clubs" | "profile" | "studio";

interface StudentHeaderProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  currentStudent: StudentProfile;
  onSwitchStudent: (student: StudentProfile) => void;
  activeLiveCount: number;
}

export const StudentHeader: React.FC<StudentHeaderProps> = ({
  activeTab,
  onSelectTab,
  currentStudent,
  onSwitchStudent,
  activeLiveCount,
}) => {
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const notifications = [
    { id: 1, title: "GDSC Hackathon is Live", desc: "Peter Mwezi just started pitching on stage.", time: "5m ago" },
    { id: 2, title: "New Upvote on your question", desc: "Faith Tatu and 14 others upvoted your Guild question.", time: "18m ago" },
    { id: 3, title: "Lab 4 CTF Walkthrough", desc: "John Wiki scheduled a cybersecurity live stream.", time: "1h ago" },
  ];

  return (
    <header className="sticky top-0 z-40 bg-obsidian-950/90 backdrop-blur-md border-b border-obsidian-800 text-zinc-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand & Campus Identity */}
        <div className="flex items-center gap-3">
          <div
            onClick={() => onSelectTab("stages")}
            className="flex items-center gap-2.5 cursor-pointer group select-none"
          >
            <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-tr from-gold-600 via-gold-500 to-amber-300 shadow-lg shadow-gold-500/20 group-hover:scale-105 transition-transform">
              <Tv className="w-5 h-5 text-obsidian-950 font-bold" />
              <span className="absolute -top-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
              </span>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-lg tracking-wider bg-gradient-to-r from-zinc-100 via-gold-300 to-gold-500 bg-clip-text text-transparent">
                  JUKWAA
                </span>
                <span className="px-1.5 py-0.2 rounded text-[10px] font-black uppercase tracking-wider bg-red-600/90 text-white shadow-sm">
                  LIVE
                </span>
              </div>
              <p className="text-[10px] text-zinc-400 font-medium tracking-wide">
                Campus Stage &bull; Social App
              </p>
            </div>
          </div>

          <div className="hidden lg:flex items-center gap-1.5 pl-3 border-l border-obsidian-800 text-xs text-zinc-400">
            <GraduationCap className="w-3.5 h-3.5 text-gold-400" />
            <span className="font-semibold text-zinc-300">Kisii National Poly</span>
          </div>
        </div>

        {/* Center Navigation Tabs */}
        <nav className="flex items-center gap-1 bg-obsidian-900/80 p-1 rounded-xl border border-obsidian-800/80">
          <button
            onClick={() => onSelectTab("stages")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === "stages"
                ? "bg-gold-500 text-obsidian-950 shadow-md shadow-gold-500/25"
                : "text-zinc-400 hover:text-zinc-200 hover:bg-obsidian-800/50"
            }`}
          >
            <Radio className="w-3.5 h-3.5" />
            <span>Live Stages</span>
            {activeLiveCount > 0 && (
              <span
                className={`ml-1 px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                  activeTab === "stages"
                    ? "bg-obsidian-950 text-gold-300"
                    : "bg-red-500/20 text-red-400 border border-red-500/30"
                }`}
              >
                {activeLiveCount}
              </span>
            )}
          </button>

          <button
            onClick={() => onSelectTab("feed")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === "feed"
                ? "bg-gold-500 text-obsidian-950 shadow-md shadow-gold-500/25"
                : "text-zinc-400 hover:text-zinc-200 hover:bg-obsidian-800/50"
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Campus Feed</span>
          </button>

          <button
            onClick={() => onSelectTab("clubs")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === "clubs"
                ? "bg-gold-500 text-obsidian-950 shadow-md shadow-gold-500/25"
                : "text-zinc-400 hover:text-zinc-200 hover:bg-obsidian-800/50"
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Clubs & Circles</span>
          </button>

          <button
            onClick={() => onSelectTab("studio")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === "studio"
                ? "bg-gradient-to-r from-red-600 to-amber-600 text-white shadow-md shadow-red-500/25"
                : "text-zinc-400 hover:text-zinc-200 hover:bg-obsidian-800/50"
            }`}
          >
            <Video className="w-3.5 h-3.5 text-red-400 group-hover:text-white" />
            <span>Broadcaster Studio</span>
          </button>
        </nav>

        {/* Right Section: Actions & Profile */}
        <div className="flex items-center gap-2.5">
          {/* Notifications */}
          <div className="relative">
            <button
              onClick={() => {
                setShowNotifications(!showNotifications);
                setShowUserMenu(false);
              }}
              className="relative p-2 rounded-lg bg-obsidian-900 border border-obsidian-800 text-zinc-300 hover:text-white hover:border-obsidian-700 transition"
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-gold-400"></span>
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 bg-obsidian-900 border border-obsidian-700 rounded-xl shadow-2xl p-3 z-50 animate-in fade-in slide-in-from-top-2">
                <div className="flex items-center justify-between pb-2 border-b border-obsidian-800">
                  <span className="text-xs font-bold text-zinc-200">Campus Alerts</span>
                  <span className="text-[10px] text-gold-400 cursor-pointer hover:underline">Mark all read</span>
                </div>
                <div className="divide-y divide-obsidian-800/60 mt-1">
                  {notifications.map((item) => (
                    <div key={item.id} className="py-2 px-1 hover:bg-obsidian-800/40 rounded-lg transition cursor-pointer">
                      <p className="text-xs font-medium text-zinc-200">{item.title}</p>
                      <p className="text-[11px] text-zinc-400 line-clamp-1">{item.desc}</p>
                      <span className="text-[9px] text-zinc-500">{item.time}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Quick Go Live Button */}
          <button
            onClick={() => onSelectTab("studio")}
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-gradient-to-r from-red-600 via-rose-600 to-amber-600 text-white shadow-md shadow-red-600/25 hover:opacity-95 transition active:scale-95"
          >
            <Flame className="w-3.5 h-3.5" />
            <span>Go Live</span>
          </button>

          {/* Student Persona Menu */}
          <div className="relative">
            <button
              onClick={() => {
                setShowUserMenu(!showUserMenu);
                setShowNotifications(false);
              }}
              className="flex items-center gap-2 pl-2 pr-2.5 py-1 rounded-xl bg-obsidian-900 border border-obsidian-800 hover:border-obsidian-700 transition"
            >
              <img
                src={currentStudent.avatar}
                alt={currentStudent.fullName}
                className="w-7 h-7 rounded-lg object-cover border border-gold-500/40"
              />
              <div className="text-left hidden md:block">
                <div className="text-xs font-bold text-zinc-200 leading-tight flex items-center gap-1">
                  <span>{currentStudent.fullName}</span>
                </div>
                <span className="text-[10px] text-zinc-400 font-mono">
                  {currentStudent.admissionNo}
                </span>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-zinc-400" />
            </button>

            {showUserMenu && (
              <div className="absolute right-0 mt-2 w-72 bg-obsidian-900 border border-obsidian-700 rounded-xl shadow-2xl p-3 z-50">
                <div className="flex items-center gap-3 pb-3 border-b border-obsidian-800">
                  <img
                    src={currentStudent.avatar}
                    alt={currentStudent.fullName}
                    className="w-10 h-10 rounded-xl object-cover border border-gold-500/50"
                  />
                  <div>
                    <h4 className="text-xs font-bold text-zinc-100">{currentStudent.fullName}</h4>
                    <p className="text-[11px] text-gold-400 font-medium">{currentStudent.course}</p>
                    <p className="text-[10px] text-zinc-400 font-mono">{currentStudent.admissionNo}</p>
                  </div>
                </div>

                <div className="mt-2.5">
                  <p className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                    Switch Student Persona
                  </p>
                  <div className="space-y-1">
                    {DEFAULT_STUDENTS.map((student) => (
                      <button
                        key={student.id}
                        onClick={() => {
                          onSwitchStudent(student);
                          setShowUserMenu(false);
                        }}
                        className={`w-full flex items-center justify-between p-2 rounded-lg text-left text-xs transition ${
                          currentStudent.id === student.id
                            ? "bg-gold-500/20 text-gold-300 border border-gold-500/30"
                            : "hover:bg-obsidian-800 text-zinc-300"
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <img
                            src={student.avatar}
                            alt={student.fullName}
                            className="w-5 h-5 rounded-md object-cover"
                          />
                          <div>
                            <div className="font-semibold">{student.fullName}</div>
                            <div className="text-[10px] text-zinc-400">{student.course}</div>
                          </div>
                        </div>
                        {currentStudent.id === student.id && (
                          <span className="text-[10px] font-bold text-gold-400">&bull; Active</span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-2 mt-2 border-t border-obsidian-800">
                  <button
                    onClick={() => {
                      onSelectTab("profile");
                      setShowUserMenu(false);
                    }}
                    className="w-full flex items-center gap-2 p-2 rounded-lg text-xs font-medium text-zinc-300 hover:bg-obsidian-800 hover:text-white transition"
                  >
                    <User className="w-4 h-4 text-gold-400" />
                    <span>View & Edit Student Profile</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
