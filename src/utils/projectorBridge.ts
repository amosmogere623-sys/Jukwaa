import { BroadcastState } from "../types/broadcast";

const STATE_CHANNEL = "jukwaa-live-state";
const RTC_CHANNEL = "jukwaa-live-rtc";
const STORAGE_KEY = "jukwaa-live-broadcast-state";

type StreamKey = "webcam" | "screen" | "bible";

let broadcastStateChannel: BroadcastChannel | null = null;
function getStateChannel(): BroadcastChannel {
  if (!broadcastStateChannel) {
    broadcastStateChannel = new BroadcastChannel(STATE_CHANNEL);
  }
  return broadcastStateChannel;
}

/**
 * Broadcasts state updates from the Studio Control window to any open Projector Output window.
 */
export function publishBroadcastState(state: BroadcastState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota
  }
  const ch = getStateChannel();
  ch.postMessage({ type: "STATE_UPDATE", payload: state });
}

export function subscribeBroadcastState(onState: (state: BroadcastState) => void): () => void {
  // 1. Immediately hydrate from localStorage if available
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as BroadcastState;
      if (parsed) onState(parsed);
    }
  } catch {
    // fallback
  }

  // 2. Listen on BroadcastChannel
  const ch = new BroadcastChannel(STATE_CHANNEL);
  ch.onmessage = (e) => {
    if (e.data?.type === "STATE_UPDATE" && e.data.payload) {
      onState(e.data.payload as BroadcastState);
    }
  };

  // 3. Listen on storage event for cross-window syncing
  const handleStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY && e.newValue) {
      try {
        const parsed = JSON.parse(e.newValue) as BroadcastState;
        if (parsed) onState(parsed);
      } catch {
        // ignore
      }
    }
  };
  window.addEventListener("storage", handleStorage);

  ch.postMessage({ type: "REQUEST_STATE" });

  return () => {
    window.removeEventListener("storage", handleStorage);
    ch.close();
  };
}

export function listenForStateRequests(getState: () => BroadcastState): () => void {
  const ch = new BroadcastChannel(STATE_CHANNEL);
  ch.onmessage = (e) => {
    if (e.data?.type === "REQUEST_STATE") {
      const state = getState();
      ch.postMessage({ type: "STATE_UPDATE", payload: state });
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch {
        // ignore
      }
    }
  };
  return () => ch.close();
}

/**
 * Local WebRTC loopback sender: streams webcam & screen share to the Projector window
 * over BroadcastChannel signaling without any external server.
 */
export function createStreamSender(getStreams: () => Record<StreamKey, MediaStream | null>) {
  const ch = new BroadcastChannel(RTC_CHANNEL);
  let pc: RTCPeerConnection | null = null;

  const startConnection = async () => {
    if (pc) {
      pc.close();
    }
    pc = new RTCPeerConnection();
    const streams = getStreams();

    (["webcam", "screen", "bible"] as StreamKey[]).forEach((key) => {
      const stream = streams[key];
      if (stream) {
        stream.getVideoTracks().forEach((track) => {
          pc?.addTrack(track, new MediaStream([track]));
        });
      }
    });

    pc.onicecandidate = (e) => {
      if (e.candidate) {
        ch.postMessage({ type: "ICE_FROM_SENDER", candidate: e.candidate.toJSON() });
      }
    };

    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);

    const streamTrackIds = {
      webcam: streams.webcam?.getVideoTracks()[0]?.id ?? null,
      screen: streams.screen?.getVideoTracks()[0]?.id ?? null,
      bible: streams.bible?.getVideoTracks()[0]?.id ?? null,
    };
    ch.postMessage({ type: "OFFER", sdp: offer, streamTrackIds });
  };

  ch.onmessage = async (e) => {
    if (e.data?.type === "PROJECTOR_READY") {
      await startConnection();
    } else if (e.data?.type === "ANSWER" && pc) {
      await pc.setRemoteDescription(new RTCSessionDescription(e.data.sdp));
    } else if (e.data?.type === "ICE_FROM_RECEIVER" && pc && e.data.candidate) {
      await pc.addIceCandidate(new RTCIceCandidate(e.data.candidate));
    }
  };

  return {
    syncStreams: () => {
      startConnection();
    },
    destroy: () => {
      pc?.close();
      ch.close();
    },
  };
}

/**
 * Local WebRTC loopback receiver for the Projector Output window.
 */
export function createStreamReceiver(
  onStreams: (streams: { webcam: MediaStream | null; screen: MediaStream | null; bible: MediaStream | null }) => void
) {
  const ch = new BroadcastChannel(RTC_CHANNEL);
  let pc: RTCPeerConnection | null = null;
  let trackMap: { webcam: string | null; screen: string | null; bible: string | null } = {
    webcam: null,
    screen: null,
    bible: null,
  };
  const received: { webcam: MediaStream | null; screen: MediaStream | null; bible: MediaStream | null } = {
    webcam: null,
    screen: null,
    bible: null,
  };

  ch.onmessage = async (e) => {
    if (e.data?.type === "OFFER") {
      if (pc) pc.close();
      pc = new RTCPeerConnection();
      trackMap = e.data.streamTrackIds;
      received.webcam = null;
      received.screen = null;
      received.bible = null;

      pc.ontrack = (ev) => {
        const track = ev.track;
        const ms = new MediaStream([track]);
        if (track.id === trackMap.webcam) {
          received.webcam = ms;
        } else if (track.id === trackMap.screen) {
          received.screen = ms;
        } else if (track.id === trackMap.bible) {
          received.bible = ms;
        }
        onStreams({ ...received });
      };

      pc.onicecandidate = (ev) => {
        if (ev.candidate) {
          ch.postMessage({ type: "ICE_FROM_RECEIVER", candidate: ev.candidate.toJSON() });
        }
      };

      await pc.setRemoteDescription(new RTCSessionDescription(e.data.sdp));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      ch.postMessage({ type: "ANSWER", sdp: answer });
    } else if (e.data?.type === "ICE_FROM_SENDER" && pc && e.data.candidate) {
      await pc.addIceCandidate(new RTCIceCandidate(e.data.candidate));
    }
  };

  ch.postMessage({ type: "PROJECTOR_READY" });

  return () => {
    pc?.close();
    ch.close();
  };
}
