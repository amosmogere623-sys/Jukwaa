export type StudentCourse =
  | "Computer Science"
  | "Information Communication Technology"
  | "Cyber Security"
  | "Electrical Engineering"
  | "Business Administration"
  | "Journalism & Mass Media"
  | "Civil Engineering"
  | "Hospitality & Tourism";

export interface StudentProfile {
  id: string;
  fullName: string;
  username: string;
  admissionNo: string;
  institution: string;
  department: string;
  course: StudentCourse;
  yearOfStudy: "Year 1" | "Year 2" | "Year 3" | "Year 4" | "Alumni";
  avatar: string;
  bio: string;
  badges: string[];
  followersCount: number;
  followingCount: number;
  isVerified: boolean;
  isLiveNow?: boolean;
}

export type StageCategory =
  | "Tech & Innovation"
  | "Campus Debates & Politics"
  | "Entertainment & Music"
  | "Study & Academic Help"
  | "Fellowship & Faith"
  | "Esports & Gaming"
  | "Career & Pitch";

export interface LiveStage {
  id: string;
  title: string;
  description: string;
  category: StageCategory;
  host: StudentProfile;
  coHosts?: StudentProfile[];
  clubName?: string;
  viewerCount: number;
  isLive: boolean;
  startedAt: string;
  thumbnailUrl: string;
  tags: string[];
  pinnedNotice?: string;
  streamSourceUrl?: string; // e.g. local stream bridge or preview video
  allowQnA: boolean;
  activeQuestionsCount: number;
  totalLikes: number;
}

export interface StageChatMessage {
  id: string;
  stageId: string;
  sender: StudentProfile;
  text: string;
  timestamp: string;
  isHost?: boolean;
  isModerator?: boolean;
  isHighlighted?: boolean;
}

export interface StageQuestion {
  id: string;
  stageId: string;
  asker: StudentProfile;
  question: string;
  upvotes: number;
  upvotedByUser: boolean;
  isAnswered: boolean;
  timestamp: string;
}

export type PostCategory =
  | "Campus Buzz"
  | "Academic Help"
  | "Tech & Hacks"
  | "Events & Stages"
  | "Hostel & Marketplace"
  | "Lost & Found";

export interface PollOption {
  id: string;
  text: string;
  votes: number;
}

export interface CampusPost {
  id: string;
  author: StudentProfile;
  content: string;
  category: PostCategory;
  tags: string[];
  imageUrl?: string;
  poll?: {
    question: string;
    options: PollOption[];
    userVotedOptionId?: string;
  };
  likesCount: number;
  isLikedByUser: boolean;
  commentsCount: number;
  sharesCount: number;
  comments: PostComment[];
  createdAt: string;
  associatedStageId?: string;
}

export interface PostComment {
  id: string;
  author: StudentProfile;
  text: string;
  createdAt: string;
  likesCount: number;
  isLikedByUser?: boolean;
}

export interface CampusClub {
  id: string;
  name: string;
  acronym: string;
  tagline: string;
  description: string;
  category: string;
  bannerUrl: string;
  avatarUrl: string;
  leader: string;
  membersCount: number;
  isJoinedByUser: boolean;
  meetingSchedule: string;
  upcomingStageTopic?: string;
}

export interface FloatingReaction {
  id: string;
  emoji: string;
  leftOffset: number; // percentage 0-100
}
