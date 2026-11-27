import React, { useState } from "react";
import {
  Calendar,
  Check,
  Plus,
  Radio,
  Users,
} from "lucide-react";
import { CampusClub, StudentProfile } from "../../types/studentSocial";

interface CampusClubsViewProps {
  clubs: CampusClub[];
  currentStudent: StudentProfile;
  onToggleJoinClub: (clubId: string) => void;
  onOpenLiveStages: () => void;
}

export const CampusClubsView: React.FC<CampusClubsViewProps> = ({
  clubs,
  currentStudent: _currentStudent,
  onToggleJoinClub,
  onOpenLiveStages,
}) => {
  const [searchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState<"all" | "joined">("all");

  const filteredClubs = clubs.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.acronym.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesJoined = selectedFilter === "all" || c.isJoinedByUser;
    return matchesSearch && matchesJoined;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-obsidian-900 border border-obsidian-800 rounded-3xl p-6 shadow-xl">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gold-500/10 border border-gold-500/30 text-xs font-bold text-gold-300">
            <Users className="w-3.5 h-3.5 text-gold-400" />
            <span>Mabaraza ya Wanafunzi &bull; Student Societies</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-zinc-100">
            Campus Clubs & Circles
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400">
            Connect with tech hubs, debate societies, cyber defense circles, and student media crews.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setSelectedFilter("all")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
              selectedFilter === "all"
                ? "bg-gold-500 text-obsidian-950"
                : "bg-obsidian-950 text-zinc-400 hover:text-zinc-200"
            }`}
          >
            All Clubs ({clubs.length})
          </button>
          <button
            onClick={() => setSelectedFilter("joined")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
              selectedFilter === "joined"
                ? "bg-gold-500 text-obsidian-950"
                : "bg-obsidian-950 text-zinc-400 hover:text-zinc-200"
            }`}
          >
            My Clubs ({clubs.filter((c) => c.isJoinedByUser).length})
          </button>
        </div>
      </div>

      {/* Clubs Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredClubs.map((club) => (
          <div
            key={club.id}
            className="bg-obsidian-900 border border-obsidian-800 rounded-2xl overflow-hidden shadow-lg flex flex-col justify-between hover:border-gold-500/40 transition group"
          >
            {/* Banner & Avatar */}
            <div>
              <div className="relative h-28 w-full overflow-hidden bg-obsidian-950">
                <img
                  src={club.bannerUrl}
                  alt={club.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 filter brightness-75"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-obsidian-900 to-transparent" />
                <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded text-[10px] font-bold bg-obsidian-950/80 backdrop-blur-md text-gold-300 border border-white/10">
                  {club.category}
                </span>
              </div>

              {/* Club Identity */}
              <div className="px-5 pt-0 -mt-7 relative z-10 space-y-2">
                <img
                  src={club.avatarUrl}
                  alt={club.name}
                  className="w-14 h-14 rounded-2xl object-cover border-2 border-obsidian-900 shadow-xl"
                />

                <div>
                  <h3 className="font-bold text-sm text-zinc-100 group-hover:text-gold-300 transition">
                    {club.name}
                  </h3>
                  <span className="text-[11px] font-mono text-zinc-400">{club.acronym}</span>
                </div>

                <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">
                  {club.description}
                </p>

                <div className="pt-2 text-xs text-zinc-400 space-y-1 bg-obsidian-950/60 p-2.5 rounded-xl border border-obsidian-800/80">
                  <div className="flex items-center gap-1.5 text-zinc-300">
                    <Calendar className="w-3.5 h-3.5 text-gold-400" />
                    <span className="text-[11px]">{club.meetingSchedule}</span>
                  </div>
                  <div className="text-[11px] text-zinc-400">
                    <span className="text-zinc-500">Lead:</span> {club.leader}
                  </div>
                </div>

                {club.upcomingStageTopic && (
                  <div
                    onClick={onOpenLiveStages}
                    className="p-2 rounded-lg bg-gold-500/10 border border-gold-500/20 text-xs cursor-pointer hover:bg-gold-500/20 transition flex items-center justify-between"
                  >
                    <div className="flex items-center gap-1.5 text-gold-300 font-semibold text-[11px] truncate">
                      <Radio className="w-3 h-3 text-red-500 animate-pulse flex-shrink-0" />
                      <span className="truncate">{club.upcomingStageTopic}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Footer / Join Toggle */}
            <div className="p-4 mt-3 border-t border-obsidian-800/80 flex items-center justify-between">
              <span className="text-xs text-zinc-400 flex items-center gap-1">
                <Users className="w-3.5 h-3.5" />
                <span>{club.membersCount} students</span>
              </span>

              <button
                onClick={() => onToggleJoinClub(club.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                  club.isJoinedByUser
                    ? "bg-obsidian-800 text-emerald-400 border border-emerald-500/30"
                    : "bg-gold-500 hover:bg-gold-400 text-obsidian-950 shadow-md shadow-gold-500/20"
                }`}
              >
                {club.isJoinedByUser ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Joined</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-3.5 h-3.5" />
                    <span>Join Club</span>
                  </>
                )}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
