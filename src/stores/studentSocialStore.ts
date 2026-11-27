import {
  CampusClub,
  CampusPost,
  LiveStage,
  StageChatMessage,
  StageQuestion,
  StudentProfile,
} from "../types/studentSocial";

export const DEFAULT_STUDENTS: StudentProfile[] = [
  {
    id: "stu-1",
    fullName: "Peter Mwezi",
    username: "peter_mwezi",
    admissionNo: "L6CSS25/001",
    institution: "Kisii National Polytechnic",
    department: "Computing & Informatics",
    course: "Computer Science",
    yearOfStudy: "Year 2",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80",
    bio: "Full-Stack Dev & Rust enthusiast. Lead organizer at Campus Tech Summit 2026. Building on JUKWAA LIVE! 🚀",
    badges: ["Tech Lead", "Hackathon Winner", "Verified Student"],
    followersCount: 342,
    followingCount: 128,
    isVerified: true,
  },
  {
    id: "stu-2",
    fullName: "Faith Tatu",
    username: "faith_tatu",
    admissionNo: "L6ICT25/042",
    institution: "Kisii National Polytechnic",
    department: "Computing & Informatics",
    course: "Information Communication Technology",
    yearOfStudy: "Year 3",
    avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80",
    bio: "Tech journalist, Student Council Communications Lead, and podcaster. Advocating for women in tech 💻✨",
    badges: ["Council Rep", "Campus Host", "Verified Student"],
    followersCount: 512,
    followingCount: 210,
    isVerified: true,
  },
  {
    id: "stu-3",
    fullName: "John Wiki",
    username: "john_wiki",
    admissionNo: "L6CYB25/088",
    institution: "Kisii National Polytechnic",
    department: "Computing & Informatics",
    course: "Cyber Security",
    yearOfStudy: "Year 1",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80",
    bio: "Ethical hacker in training. CTF player & network forensics enthusiast. Always curious 🛡️⚡",
    badges: ["CTF Champion", "Bug Hunter"],
    followersCount: 220,
    followingCount: 95,
    isVerified: true,
  },
];

export const INITIAL_STAGES: LiveStage[] = [
  {
    id: "stage-101",
    title: "Campus AI & Web3 Hackathon: Live Demo Day & Pitches!",
    description: "Watch 8 student finalist teams pitch their software solutions to industry judges live on JUKWAA stage.",
    category: "Tech & Innovation",
    host: DEFAULT_STUDENTS[0],
    clubName: "Google Developer Student Club (GDSC)",
    viewerCount: 184,
    isLive: true,
    startedAt: "25m ago",
    thumbnailUrl: "https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=800&q=80",
    tags: ["Hackathon", "Coding", "WebDev", "TechPitch"],
    pinnedNotice: "📢 Judges scoring is open! Submit your audience Q&A questions below.",
    allowQnA: true,
    activeQuestionsCount: 6,
    totalLikes: 432,
  },
  {
    id: "stage-102",
    title: "Guild Presidential Debate 2026: The Candidates Face Off",
    description: "Live moderation of student government candidates addressing hostel Wi-Fi, lab equipment, and student welfare.",
    category: "Campus Debates & Politics",
    host: DEFAULT_STUDENTS[1],
    clubName: "Campus Debating Society",
    viewerCount: 312,
    isLive: true,
    startedAt: "1h 10m ago",
    thumbnailUrl: "https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=800&q=80",
    tags: ["StudentPolitics", "Debate", "GuildElections", "CampusLeadership"],
    pinnedNotice: "⚠️ Civil discourse strictly enforced in chat. Questions upvoted by 15+ students are asked live on stage.",
    allowQnA: true,
    activeQuestionsCount: 14,
    totalLikes: 890,
  },
  {
    id: "stage-103",
    title: "Night Vibes Radio: Student DJ Set & Weekend Playlist",
    description: "Relax, study, or party with DJ Kev live from Main Hall studio. Send your music requests in chat!",
    category: "Entertainment & Music",
    host: {
      id: "stu-4",
      fullName: "Kevin 'DJ Kev' Ochieng",
      username: "dj_kevo",
      admissionNo: "L6JMM25/014",
      institution: "Kisii National Polytechnic",
      department: "Journalism & Media",
      course: "Journalism & Mass Media",
      yearOfStudy: "Year 2",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80",
      bio: "Resident campus sound engineer and DJ. Spinning Afrobeat, Amapiano & Chillhop 🎧",
      badges: ["Campus DJ", "Media Crew"],
      followersCount: 680,
      followingCount: 140,
      isVerified: true,
    },
    clubName: "Campus Radio & Entertainment",
    viewerCount: 97,
    isLive: true,
    startedAt: "40m ago",
    thumbnailUrl: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=800&q=80",
    tags: ["CampusRadio", "Afrobeats", "MusicLive", "ChillVibes"],
    allowQnA: false,
    activeQuestionsCount: 0,
    totalLikes: 615,
  },
  {
    id: "stage-104",
    title: "Capture The Flag (CTF) Live Walkthrough: Reverse Engineering",
    description: "Breaking down the winning exploit from yesterday's regional cybersecurity qualifier. Binary analysis in Ghidra.",
    category: "Tech & Innovation",
    host: DEFAULT_STUDENTS[2],
    clubName: "CyberSec Guild",
    viewerCount: 65,
    isLive: true,
    startedAt: "12m ago",
    thumbnailUrl: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=800&q=80",
    tags: ["CyberSecurity", "EthicalHacking", "ReverseEngineering", "CTF"],
    allowQnA: true,
    activeQuestionsCount: 3,
    totalLikes: 198,
  },
];

export const INITIAL_POSTS: CampusPost[] = [
  {
    id: "post-1",
    author: DEFAULT_STUDENTS[0],
    content: "Big announcement! The Computer Science department is hosting a 24-Hour Code Jam next Friday at the Innovation Lab. Prizes include cloud credits, mechanical keyboards, and mentorship internships! What language will your team be building with?",
    category: "Tech & Hacks",
    tags: ["CodeJam", "Innovations", "CSDepartment"],
    poll: {
      question: "Primary tech stack for your Hackathon project?",
      options: [
        { id: "opt-1", text: "React / Next.js / TypeScript", votes: 48 },
        { id: "opt-2", text: "Python / FastAPI / PyTorch", votes: 34 },
        { id: "opt-3", text: "Rust / Tauri / WebAssembly", votes: 29 },
        { id: "opt-4", text: "Flutter / Kotlin Mobile", votes: 16 },
      ],
      userVotedOptionId: "opt-3",
    },
    likesCount: 54,
    isLikedByUser: true,
    commentsCount: 12,
    sharesCount: 7,
    createdAt: "2 hours ago",
    comments: [
      {
        id: "c-1",
        author: DEFAULT_STUDENTS[1],
        text: "GDSC members will be there to mentor beginners! Don't miss this one 🙌",
        createdAt: "1 hour ago",
        likesCount: 8,
      },
      {
        id: "c-2",
        author: DEFAULT_STUDENTS[2],
        text: "Make sure you secure those API endpoints, folks. I will be doing vulnerability scanning on demo day 😉",
        createdAt: "45m ago",
        likesCount: 15,
      },
    ],
  },
  {
    id: "post-2",
    author: DEFAULT_STUDENTS[1],
    content: "Tonight's Guild Presidential Debate will be streamed live on JUKWAA LIVE stage starting 7:30 PM EAT! Make your voice heard. We have opened the audience question queue so you can submit questions directly to the candidates right now.",
    category: "Campus Buzz",
    tags: ["GuildDebate", "StudentLeadership", "KNPVotes"],
    imageUrl: "https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=800&q=80",
    likesCount: 89,
    isLikedByUser: false,
    commentsCount: 24,
    sharesCount: 31,
    createdAt: "4 hours ago",
    associatedStageId: "stage-102",
    comments: [
      {
        id: "c-3",
        author: DEFAULT_STUDENTS[0],
        text: "Will the candidates address the hostel fiber optic extension? That's our top question from Tech Hall.",
        createdAt: "3 hours ago",
        likesCount: 19,
      },
    ],
  },
  {
    id: "post-3",
    author: DEFAULT_STUDENTS[2],
    content: "Found a USB drive marked 'CyberSec Project 2026' near Lab 4 today. Handed it over to the department technician desk. If it is yours, go verify your admission number to collect it!",
    category: "Lost & Found",
    tags: ["LostAndFound", "CampusNotice", "Lab4"],
    likesCount: 22,
    isLikedByUser: false,
    commentsCount: 3,
    sharesCount: 11,
    createdAt: "6 hours ago",
    comments: [],
  },
];

export const INITIAL_CLUBS: CampusClub[] = [
  {
    id: "club-1",
    name: "Google Developer Student Club",
    acronym: "GDSC KNP",
    tagline: "Connecting student developers to real-world impact.",
    description: "A community for university and polytechnic students interested in Google developer technologies, open-source, mobile, and cloud.",
    category: "Tech & Innovation",
    bannerUrl: "https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=800&q=80",
    avatarUrl: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=200&q=80",
    leader: "Peter Mwezi (Lead)",
    membersCount: 284,
    isJoinedByUser: true,
    meetingSchedule: "Wednesdays 4:00 PM (Lab 3)",
    upcomingStageTopic: "Building Modern Desktop Apps with Rust & Tauri",
  },
  {
    id: "club-2",
    name: "Campus Debating Society",
    acronym: "CDS",
    tagline: "Fostering articulate leaders, critical thinkers, and champions.",
    description: "National tournament finalists. Parliamentary style debate, impromptu speeches, and campus forum hosting.",
    category: "Arts & Leadership",
    bannerUrl: "https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=800&q=80",
    avatarUrl: "https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=200&q=80",
    leader: "Faith Tatu (President)",
    membersCount: 142,
    isJoinedByUser: true,
    meetingSchedule: "Thursdays 5:00 PM (Auditorium)",
    upcomingStageTopic: "Annual Inter-Faculty Public Speaking Championship",
  },
  {
    id: "club-3",
    name: "Cyber Security & Ethical Hackers Guild",
    acronym: "CYB-GUILD",
    tagline: "Defending networks, mastering cryptography, conquering CTFs.",
    description: "Hands-on vulnerability labs, red-teaming simulations, and cyber defense training for polytechnic techies.",
    category: "Tech & Innovation",
    bannerUrl: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=800&q=80",
    avatarUrl: "https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=200&q=80",
    leader: "John Wiki (Captain)",
    membersCount: 195,
    isJoinedByUser: false,
    meetingSchedule: "Saturdays 2:00 PM (Virtual / Lab 4)",
    upcomingStageTopic: "Live Penetration Testing of Vulnerable Machines",
  },
  {
    id: "club-4",
    name: "Christian Union Fellowship",
    acronym: "CU",
    tagline: "Worship, spiritual growth, community outreach and discipleship.",
    description: "Weekly worship gatherings, Bible study cells across all campus hostels, choir practice, and live praise stages.",
    category: "Fellowship & Faith",
    bannerUrl: "https://images.unsplash.com/photo-1438232992991-995b7058bbb3?auto=format&fit=crop&w=800&q=80",
    avatarUrl: "https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&w=200&q=80",
    leader: "Eunice Moraa (Chairperson)",
    membersCount: 460,
    isJoinedByUser: false,
    meetingSchedule: "Sundays 9:00 AM & Wednesdays 6:30 PM",
    upcomingStageTopic: "Mega Sunday Live Praise & Worship Stage",
  },
  {
    id: "club-5",
    name: "Polytechnic Media & Broadcasting Syndicate",
    acronym: "JUKWAA-MEDIA",
    tagline: "Every camera, every mic, every live broadcast on campus.",
    description: "The crew that runs live video switching, audio engineering, streaming, and podcast production across campus events.",
    category: "Media & Production",
    bannerUrl: "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=800&q=80",
    avatarUrl: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=200&q=80",
    leader: "David Macharia (Chief Tech)",
    membersCount: 88,
    isJoinedByUser: true,
    meetingSchedule: "Fridays 3:00 PM (Studio 1)",
    upcomingStageTopic: "Multi-camera Live Production Workshop",
  },
];

export const INITIAL_STAGE_MESSAGES: Record<string, StageChatMessage[]> = {
  "stage-101": [
    {
      id: "m-1",
      stageId: "stage-101",
      sender: DEFAULT_STUDENTS[1],
      text: "Welcome everyone! The hackathon pitch stream is officially live on JUKWAA!",
      timestamp: "10:02 AM",
      isModerator: true,
    },
    {
      id: "m-2",
      stageId: "stage-101",
      sender: DEFAULT_STUDENTS[2],
      text: "Team 2's smart campus attendance system demo looks crisp 🔥",
      timestamp: "10:05 AM",
    },
    {
      id: "m-3",
      stageId: "stage-101",
      sender: DEFAULT_STUDENTS[0],
      text: "Thanks John! Next up we have Team 3 presenting automated water billing for hostel blocks.",
      timestamp: "10:08 AM",
      isHost: true,
    },
  ],
  "stage-102": [
    {
      id: "m-4",
      stageId: "stage-102",
      sender: DEFAULT_STUDENTS[1],
      text: "Reminder: Keep the chat civil and focused on student policy proposals.",
      timestamp: "7:31 PM",
      isHost: true,
    },
    {
      id: "m-5",
      stageId: "stage-102",
      sender: DEFAULT_STUDENTS[0],
      text: "Audio is coming through loud and clear from the podium 👏",
      timestamp: "7:33 PM",
    },
  ],
};

export const INITIAL_STAGE_QUESTIONS: Record<string, StageQuestion[]> = {
  "stage-101": [
    {
      id: "q-1",
      stageId: "stage-101",
      asker: DEFAULT_STUDENTS[2],
      question: "For Team 2: How are you securing the RFID badge scanning against replay attacks?",
      upvotes: 18,
      upvotedByUser: false,
      isAnswered: true,
      timestamp: "10:12 AM",
    },
    {
      id: "q-2",
      stageId: "stage-101",
      asker: DEFAULT_STUDENTS[1],
      question: "Are the APIs built for offline sync when the campus Wi-Fi drops?",
      upvotes: 24,
      upvotedByUser: true,
      isAnswered: false,
      timestamp: "10:15 AM",
    },
  ],
  "stage-102": [
    {
      id: "q-3",
      stageId: "stage-102",
      asker: DEFAULT_STUDENTS[0],
      question: "What is your concrete plan to extend solar-powered backup lighting to the library study wings?",
      upvotes: 41,
      upvotedByUser: true,
      isAnswered: false,
      timestamp: "7:40 PM",
    },
  ],
};

const STORAGE_KEYS = {
  CURRENT_STUDENT: "jukwaa_social_current_student",
  ALL_STUDENTS: "jukwaa_social_all_students",
  STAGES: "jukwaa_social_stages",
  POSTS: "jukwaa_social_posts",
  CLUBS: "jukwaa_social_clubs",
  MESSAGES: "jukwaa_social_messages",
  QUESTIONS: "jukwaa_social_questions",
};

export class StudentSocialStore {
  static getCurrentStudent(): StudentProfile {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.CURRENT_STUDENT);
      if (data) return JSON.parse(data);
    } catch {}
    return DEFAULT_STUDENTS[0];
  }

  static setCurrentStudent(student: StudentProfile) {
    try {
      localStorage.setItem(STORAGE_KEYS.CURRENT_STUDENT, JSON.stringify(student));
    } catch {}
  }

  static getAllStudents(): StudentProfile[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.ALL_STUDENTS);
      if (data) return JSON.parse(data);
    } catch {}
    return DEFAULT_STUDENTS;
  }

  static getStages(): LiveStage[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.STAGES);
      if (data) return JSON.parse(data);
    } catch {}
    return INITIAL_STAGES;
  }

  static saveStages(stages: LiveStage[]) {
    try {
      localStorage.setItem(STORAGE_KEYS.STAGES, JSON.stringify(stages));
    } catch {}
  }

  static getPosts(): CampusPost[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.POSTS);
      if (data) return JSON.parse(data);
    } catch {}
    return INITIAL_POSTS;
  }

  static savePosts(posts: CampusPost[]) {
    try {
      localStorage.setItem(STORAGE_KEYS.POSTS, JSON.stringify(posts));
    } catch {}
  }

  static getClubs(): CampusClub[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.CLUBS);
      if (data) return JSON.parse(data);
    } catch {}
    return INITIAL_CLUBS;
  }

  static saveClubs(clubs: CampusClub[]) {
    try {
      localStorage.setItem(STORAGE_KEYS.CLUBS, JSON.stringify(clubs));
    } catch {}
  }

  static getMessages(stageId: string): StageChatMessage[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.MESSAGES);
      if (raw) {
        const all = JSON.parse(raw) as Record<string, StageChatMessage[]>;
        return all[stageId] || INITIAL_STAGE_MESSAGES[stageId] || [];
      }
    } catch {}
    return INITIAL_STAGE_MESSAGES[stageId] || [];
  }

  static addMessage(stageId: string, message: StageChatMessage) {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.MESSAGES);
      const all: Record<string, StageChatMessage[]> = raw
        ? JSON.parse(raw)
        : { ...INITIAL_STAGE_MESSAGES };
      if (!all[stageId]) all[stageId] = [];
      all[stageId].push(message);
      localStorage.setItem(STORAGE_KEYS.MESSAGES, JSON.stringify(all));
    } catch {}
  }

  static getQuestions(stageId: string): StageQuestion[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.QUESTIONS);
      if (raw) {
        const all = JSON.parse(raw) as Record<string, StageQuestion[]>;
        return all[stageId] || INITIAL_STAGE_QUESTIONS[stageId] || [];
      }
    } catch {}
    return INITIAL_STAGE_QUESTIONS[stageId] || [];
  }

  static saveQuestions(stageId: string, questions: StageQuestion[]) {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.QUESTIONS);
      const all: Record<string, StageQuestion[]> = raw
        ? JSON.parse(raw)
        : { ...INITIAL_STAGE_QUESTIONS };
      all[stageId] = questions;
      localStorage.setItem(STORAGE_KEYS.QUESTIONS, JSON.stringify(all));
    } catch {}
  }
}
