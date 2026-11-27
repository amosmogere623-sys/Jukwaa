// ─── Core Church Types ─────────────────────────────────────────────────────

export type ChurchDenomination =
  | "Pentecostal"
  | "Anglican"
  | "Catholic"
  | "SDA"
  | "Baptist"
  | "Methodist"
  | "Presbyterian"
  | "PCEA"
  | "AIC"
  | "CITAM"
  | "Independent / Non-denominational"
  | "Other";

export interface ServiceTime {
  day: string; // e.g. "Sunday", "Wednesday"
  time: string; // e.g. "8:00 AM"
  label?: string; // e.g. "Main Service", "Youth Service", "Swahili Service"
}

export interface SocialLinks {
  facebook?: string;
  youtube?: string;
  instagram?: string;
  website?: string;
  whatsapp?: string;
}

export interface Church {
  id: string;
  name: string;
  denomination: ChurchDenomination;
  pastor: string;
  phone?: string;
  email?: string;
  location: string;         // Human-readable address
  area: string;             // Neighbourhood / estate / town
  county: string;           // e.g. "Kisii", "Nairobi"
  lat?: number;
  lng?: number;
  logoUrl: string;
  bannerUrl: string;
  photos: string[];
  about: string;
  serviceTimes: ServiceTime[];
  socialLinks?: SocialLinks;
  followersCount: number;
  isFollowedByUser: boolean;
  isVerified: boolean;
  isLiveNow?: boolean;
  memberCount?: number;
  founded?: string;
}

// ─── Event Types ───────────────────────────────────────────────────────────

export type EventCategory =
  | "Sunday Service"
  | "Crusade & Revival"
  | "Conference & Summit"
  | "Youth & Teen"
  | "Choir & Worship Night"
  | "Prayer & Fasting"
  | "Women's Fellowship"
  | "Men's Fellowship"
  | "Wedding & Dedication"
  | "Community Outreach"
  | "Seminar & Workshop"
  | "Other";

export interface ChurchEvent {
  id: string;
  title: string;
  description: string;
  category: EventCategory;
  church: Church;
  date: string;        // ISO date string
  startTime: string;   // e.g. "10:00 AM"
  endTime?: string;
  location: string;
  area: string;
  imageUrl: string;
  tags: string[];
  isFeatured: boolean;
  isMultiDay: boolean;
  endDate?: string;
  attendingCount: number;
  isAttendingByUser: boolean;
  hasLiveStream: boolean;
  liveStreamUrl?: string;
  createdAt: string;
  likesCount: number;
  isLikedByUser: boolean;
  commentsCount: number;
  comments: EventComment[];
  postedByUserId?: string;
}

// ─── Community Post (photos/videos from events) ───────────────────────────

export type PostMediaType = "photo" | "video" | "text";

export interface CommunityPost {
  id: string;
  authorName: string;
  authorAvatar: string;
  authorChurch?: string;
  mediaType: PostMediaType;
  mediaUrl?: string;
  content: string;
  eventId?: string;
  churchId?: string;
  eventTitle?: string;
  tags: string[];
  likesCount: number;
  isLikedByUser: boolean;
  commentsCount: number;
  comments: EventComment[];
  createdAt: string;
}

export interface EventComment {
  id: string;
  authorName: string;
  authorAvatar: string;
  text: string;
  createdAt: string;
}

// ─── Live Stream ───────────────────────────────────────────────────────────

export interface LiveStream {
  id: string;
  church: Church;
  title: string;
  description: string;
  thumbnailUrl: string;
  viewerCount: number;
  startedAt: string;
  isLive: boolean;
  youtubeEmbedId?: string;
  category: EventCategory;
  tags: string[];
  chatEnabled: boolean;
  totalLikes: number;
}

// ─── App User ──────────────────────────────────────────────────────────────

export interface AppUser {
  id: string;
  name: string;
  avatar: string;
  area: string;
  followedChurchIds: string[];
}
