import { SocialDestination, StreamEncoderConfig } from "../types/broadcast";
import { loadSettings, saveSettings } from "../stores/appSettings";

export interface StreamStats {
  isLive: boolean;
  liveSeconds: number;
  cpuPercent: number;
  memoryMb: number;
  fps: number;
  bitrateKbps: number;
  droppedFrames: number;
}

class StreamingService {
  private destinations: SocialDestination[] = [];
  private encoder: StreamEncoderConfig = { resolution: "1080p60", bitrateKbps: 4500 };
  private listeners: Array<(stats: StreamStats) => void> = [];
  private statsInterval: number | null = null;
  private isLive = false;
  private liveSeconds = 0;

  constructor() {
    const s = loadSettings();
    this.destinations = s.streaming.destinations;
    this.encoder = s.streaming.encoder;
  }

  public getDestinations(): SocialDestination[] {
    return [...this.destinations];
  }

  public updateDestinations(d: SocialDestination[]) {
    this.destinations = d;
    saveSettings({
      streaming: {
        encoder: { ...this.encoder, fps: 60, keyframeIntervalSec: 2 },
        destinations: d,
      },
    });
  }

  public getEncoder(): StreamEncoderConfig {
    return { ...this.encoder };
  }

  public updateEncoder(e: StreamEncoderConfig) {
    this.encoder = e;
    saveSettings({
      streaming: {
        encoder: { ...e, fps: 60, keyframeIntervalSec: 2 },
        destinations: this.destinations,
      },
    });
  }

  public startStreaming(): void {
    this.isLive = true;
    this.liveSeconds = 0;
    this.startStatsLoop();
  }

  public stopStreaming(): void {
    this.isLive = false;
    this.stopStatsLoop();
  }

  public subscribe(cb: (stats: StreamStats) => void): () => void {
    this.listeners.push(cb);
    cb(this.getCurrentStats());
    this.startStatsLoop();
    return () => {
      this.listeners = this.listeners.filter((l) => l !== cb);
      if (this.listeners.length === 0 && !this.isLive) {
        this.stopStatsLoop();
      }
    };
  }

  public getCurrentStats(): StreamStats {
    const baseCpu = this.isLive ? 12 : 5;
    const cpuJitter = Math.floor(Math.random() * 4);
    return {
      isLive: this.isLive,
      liveSeconds: this.liveSeconds,
      cpuPercent: baseCpu + cpuJitter,
      memoryMb: 1420 + Math.floor(Math.random() * 50),
      fps: this.isLive ? 60 : 0,
      bitrateKbps: this.isLive ? this.encoder.bitrateKbps : 0,
      droppedFrames: 0,
    };
  }

  private startStatsLoop() {
    if (this.statsInterval) return;
    this.statsInterval = window.setInterval(() => {
      if (this.isLive) {
        this.liveSeconds += 1;
      }
      const stats = this.getCurrentStats();
      this.listeners.forEach((cb) => cb(stats));
    }, 1000);
  }

  private stopStatsLoop() {
    if (this.statsInterval && !this.isLive && this.listeners.length === 0) {
      clearInterval(this.statsInterval);
      this.statsInterval = null;
    }
  }
}

export const streamService = new StreamingService();
