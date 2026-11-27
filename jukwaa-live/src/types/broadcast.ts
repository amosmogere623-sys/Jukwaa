export type SourceType = "webcam" | "screen" | "video" | "image" | "ndi" | "bible-app" | "audio" | "call" | "none";

export type OutputLayout = "fullscreen" | "split-pip" | "side-by-side";

export type CameraMode = "wired" | "wireless" | "ndi";

export type LayoutTheme = "gold" | "blue" | "clean";

export type BibleDisplayMode = "fullscreen" | "half-screen" | "lower-third";

export interface CameraConfig {
  resolution: "1080p" | "720p" | "4K" | "480p";
  fps: 60 | 30 | 24;
  aspectRatio: "16:9" | "4:3" | "9:16";
  zoom: number; // 1.0 to 3.0
  flip: boolean;
  mirror: boolean;
  brightness: number; // 50 to 150 (%)
  contrast: number; // 50 to 150 (%)
  audioDeviceId?: string;
  cameraName?: string;
}

export interface GuestCallInfo {
  id: string;
  callerName: string;
  location?: string;
  isAudioMuted: boolean;
  isVideoMuted: boolean;
  status: "connected" | "ringing" | "disconnected";
  connectedAt: string;
  layoutMode?: "fullscreen" | "side-by-side" | "pip";
  previewStreamUrl?: string;
}

export interface DisplayOutputConfig {
  mode: "program" | "projector-custom" | "lyrics" | "bible" | "blackout" | "freeze";
  targetScreenId?: string;
  targetScreenLabel?: string;
  fullscreen: boolean;
}

export type ProjectionSlideTheme =
  | "transparent"
  | "obsidian-gold"
  | "royal-blue"
  | "worship-purple"
  | "sunset-amber"
  | "solid-black";

export interface ProjectionSlide {
  visible: boolean;
  title?: string;
  sectionLabel?: string;
  text: string;
  displayMode: BibleDisplayMode;
  background: ProjectionSlideTheme;
  fontSize?: "md" | "lg" | "xl";
  clearTextOnly?: boolean;
}

export interface BibleSlide {
  visible: boolean;
  reference: string;
  text: string;
  version: string;
  displayMode?: BibleDisplayMode;
}

export interface BibleAppOverlayConfig {
  visible: boolean;
  displayMode: BibleDisplayMode;
}

export interface NdiOverlayConfig {
  visible: boolean;
  displayMode: BibleDisplayMode;
  ndiUrl: string;
  sourceName?: string;
}

export interface NdiSourceItem {
  id: string;
  name: string;
  ipAddress: string;
  port: number;
  ndiUrl: string;
  isBibleShow: boolean;
  status: "online" | "offline" | "connecting";
  fps?: number;
  resolution?: string;
}

export interface NdiOutputConfig {
  enabled: boolean;
  streamName: string;
  includeAlpha: boolean;
  connectedClients: number;
}

export interface OutputConfig {
  layout: OutputLayout;
  primarySource: SourceType;
  secondarySource: SourceType;
  showCaptions: boolean;
  captionTitle: string;
  captionText: string;
  theme?: LayoutTheme;
  watermark?: string;
  bible?: BibleSlide;
  bibleAppOverlay?: BibleAppOverlayConfig;
  ndiOverlay?: NdiOverlayConfig;
  bibleDisplayMode?: BibleDisplayMode;
  bibleAppUrl?: string;
  projectionSlide?: ProjectionSlide;
  blackout?: boolean;
  logoScreen?: {
    visible: boolean;
    title: string;
    subtitle: string;
  };
  alertBanner?: {
    visible: boolean;
    text: string;
  };
  cameraConfig?: CameraConfig;
  cameraMode?: CameraMode;
  wirelessUrl?: string;
  callInfo?: GuestCallInfo;
  guestCallId?: string;
}

export type LowerThirdStyle =
  | "bar-left"
  | "bar-center"
  | "bar-right"
  | "news-lower"
  | "church-name"
  | "score-bug"
  | "ticker";

export type LowerThirdTheme = "gold" | "red" | "blue" | "white" | "green" | "black";

export interface LowerThirdItem {
  id: string;
  style: LowerThirdStyle;
  theme: LowerThirdTheme;
  primaryText: string;
  secondaryText: string;
  visible: boolean;
}

export interface BroadcastState {
  isLive: boolean;
  isProjecting: boolean;
  liveSeconds: number;
  projector: OutputConfig;
  stream: OutputConfig;
  lowerThirds?: LowerThirdItem[];
}

export interface CameraDevice {
  deviceId: string;
  label: string;
}

export interface AudioDevice {
  deviceId: string;
  label: string;
}

export interface RecordedClip {
  id: string;
  name: string;
  url: string;
  durationSeconds: number;
  sizeBytes: number;
  createdAt: string;
}

export interface AddedInput {
  id: string;
  kind: "camera" | "screen" | "video" | "image" | "ndi" | "bible" | "standby" | "audio" | "call";
  label: string;
  audioDeviceId?: string;
  audioGain?: number; // 0-200
  sourceType: SourceType;
  cameraMode?: CameraMode;
  cameraConfig?: CameraConfig;
  callInfo?: GuestCallInfo;
  wirelessUrl?: string;
  ndiUrl?: string;
  fileUrl?: string;
  bibleAppUrl?: string;
  bibleDisplayMode?: BibleDisplayMode;
  bible?: BibleSlide;
}

export type SocialPlatformId =
  | "youtube"
  | "facebook"
  | "tiktok"
  | "instagram"
  | "x"
  | "custom";

export interface SocialDestination {
  id: SocialPlatformId;
  name: string;
  enabled: boolean;
  rtmpUrl: string;
  streamKey: string;
}

export interface StreamEncoderConfig {
  resolution: "1080p60" | "1080p30" | "720p30";
  bitrateKbps: number;
}
