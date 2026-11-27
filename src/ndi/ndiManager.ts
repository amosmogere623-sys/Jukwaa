import { NdiSourceItem } from "../types/broadcast";
import { loadSettings } from "../stores/appSettings";

export interface NdiDiscoveryEvent {
  sources: NdiSourceItem[];
  activeBibleShow: NdiSourceItem | null;
}

class NdiNetworkManager {
  private sources: NdiSourceItem[] = [];
  private listeners: Array<(event: NdiDiscoveryEvent) => void> = [];
  private intervalId: number | null = null;

  constructor() {
    this.initDefaultSources();
  }

  private initDefaultSources() {
    const settings = loadSettings();
    this.sources = settings.ndi.discoveredPresets.map((p, idx) => ({
      id: `ndi-src-${idx + 1}`,
      name: p.name,
      ipAddress: "192.168.1." + (100 + idx),
      port: 5960 + idx,
      ndiUrl: p.url,
      isBibleShow: p.isBibleShow,
      status: "online",
      fps: 60,
      resolution: "1920x1080",
    }));
  }

  public startDiscovery() {
    if (this.intervalId) return;
    this.notify();
    this.intervalId = window.setInterval(() => {
      this.scanNetwork();
    }, 5000);
  }

  public stopDiscovery() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  public subscribe(listener: (event: NdiDiscoveryEvent) => void): () => void {
    this.listeners.push(listener);
    listener({
      sources: this.sources,
      activeBibleShow: this.getActiveBibleShow(),
    });
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  public getSources(): NdiSourceItem[] {
    return [...this.sources];
  }

  public getActiveBibleShow(): NdiSourceItem | null {
    return this.sources.find((s) => s.isBibleShow && s.status === "online") || null;
  }

  public addManualSource(name: string, url: string, isBibleShow = false): NdiSourceItem {
    const cleanUrl = url.startsWith("ndi://") ? url : `ndi://${url}`;
    const newItem: NdiSourceItem = {
      id: `ndi-manual-${Date.now()}`,
      name: name || cleanUrl.replace("ndi://", ""),
      ipAddress: "Manual Host",
      port: 5961,
      ndiUrl: cleanUrl,
      isBibleShow,
      status: "online",
      fps: 60,
      resolution: "1920x1080",
    };
    this.sources.unshift(newItem);
    this.notify();
    return newItem;
  }

  private scanNetwork() {
    // Ping simulated/LAN NDI discovery
    this.notify();
  }

  private notify() {
    const event: NdiDiscoveryEvent = {
      sources: this.sources,
      activeBibleShow: this.getActiveBibleShow(),
    };
    this.listeners.forEach((l) => l(event));
  }
}

export const ndiManager = new NdiNetworkManager();
