import defaultSettingsJson from "../config/settings.json";
import { CameraConfig, SocialDestination, StreamEncoderConfig } from "../types/broadcast";

export interface AppSettings {
  appName: string;
  version: string;
  projectName: string;
  theme: string;
  streaming: {
    encoder: StreamEncoderConfig & { fps: number; keyframeIntervalSec: number };
    destinations: SocialDestination[];
  };
  cameraDefaults: CameraConfig;
  ndi: {
    outputStreamName: string;
    includeAlpha: boolean;
    bibleShow: {
      defaultNdiUrl: string;
      autoConnect: boolean;
      displayMode: "fullscreen" | "half-screen" | "lower-third";
    };
    discoveredPresets: Array<{ name: string; url: string; isBibleShow: boolean }>;
  };
  projector: {
    targetMonitorId: string;
    targetMonitorName: string;
    autoMirrorProgram: boolean;
    background: string;
    fullscreenOnLaunch: boolean;
  };
  audio: {
    masterGain: number;
    defaultMicDevice: string;
    defaultLineInDevice: string;
    muteOnStartup: boolean;
  };
  // Compatibility helpers
  bibleStageUrl?: string;
  quickVerses?: Array<{ ref: string; version: string; text: string }>;
}

const STORAGE_KEY = "jukwaa-live-settings-v1";

export const DEFAULT_SETTINGS: AppSettings = {
  ...(defaultSettingsJson as unknown as AppSettings),
  bibleStageUrl: defaultSettingsJson.ndi.bibleShow.defaultNdiUrl,
  quickVerses: [],
};

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return { ...DEFAULT_SETTINGS, ...parsed };
    }
  } catch {
    // fallback
  }
  return DEFAULT_SETTINGS;
}

export function saveSettings(settings: Partial<AppSettings>): AppSettings {
  const current = loadSettings();
  const next = { ...current, ...settings };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

export function resetToDefaults(): AppSettings {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
  return DEFAULT_SETTINGS;
}
