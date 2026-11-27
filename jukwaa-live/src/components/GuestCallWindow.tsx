import React, { useEffect, useRef, useState } from "react";
import { Camera, Mic, MicOff, Phone, PhoneCall, Radio, Send, Sparkles, User, Video, VideoOff } from "lucide-react";
import { GuestCallInfo } from "../types/broadcast";

const CALL_CHANNEL = "jukwaa-live-guest-call";

export const GuestCallWindow: React.FC = () => {
  const [callerName, setCallerName] = useState<string>("Guest Speaker");
  const [location, setLocation] = useState<string>("Remote Studio");
  const [isJoined, setIsJoined] = useState<boolean>(false);
  const [audioMuted, setAudioMuted] = useState<boolean>(false);
  const [videoMuted, setVideoMuted] = useState<boolean>(false);

  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);

  // Initialize camera for guest
  const startGuestMedia = async () => {
    try {
      if (navigator.mediaDevices?.getUserMedia) {
        const ms = await navigator.mediaDevices.getUserMedia({
          video: { width: 1280, height: 720 },
          audio: true,
        });
        setLocalStream(ms);
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = ms;
        }
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    startGuestMedia();
    return () => {
      localStream?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  // Broadcast join state to Studio Control
  const handleJoinCall = () => {
    setIsJoined(true);
    const callInfo: GuestCallInfo = {
      id: `guest-${Date.now()}`,
      callerName: callerName.trim() || "Guest Speaker",
      location: location.trim() || "Remote",
      isAudioMuted: audioMuted,
      isVideoMuted: videoMuted,
      status: "connected",
      connectedAt: new Date().toLocaleTimeString(),
      layoutMode: "side-by-side",
    };

    try {
      localStorage.setItem("jukwaa-active-guest-call", JSON.stringify(callInfo));
    } catch {
      // ignore
    }

    const ch = new BroadcastChannel(CALL_CHANNEL);
    ch.postMessage({ type: "GUEST_JOINED", payload: callInfo });
  };

  const handleLeaveCall = () => {
    setIsJoined(false);
    try {
      localStorage.removeItem("jukwaa-active-guest-call");
    } catch {
      // ignore
    }
    const ch = new BroadcastChannel(CALL_CHANNEL);
    ch.postMessage({ type: "GUEST_LEFT" });
  };

  const toggleMic = () => {
    setAudioMuted(!audioMuted);
    if (localStream) {
      localStream.getAudioTracks().forEach((t) => (t.enabled = audioMuted));
    }
    const ch = new BroadcastChannel(CALL_CHANNEL);
    ch.postMessage({ type: "GUEST_AUDIO_TOGGLE", muted: !audioMuted });
  };

  const toggleVideo = () => {
    setVideoMuted(!videoMuted);
    if (localStream) {
      localStream.getVideoTracks().forEach((t) => (t.enabled = videoMuted));
    }
    const ch = new BroadcastChannel(CALL_CHANNEL);
    ch.postMessage({ type: "GUEST_VIDEO_TOGGLE", muted: !videoMuted });
  };

  return (
    <div className="flex min-h-screen flex-col bg-obsidian-950 text-zinc-100">
      {/* Header */}
      <header className="flex items-center justify-between border-b border-obsidian-800 bg-obsidian-900/90 px-6 py-3.5 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-500/40 bg-emerald-500/10 text-emerald-400">
            <PhoneCall className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-black tracking-wider text-emerald-400">JUKWAA LIVE CALL</h1>
              <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-300">
                vMix Call Client
              </span>
            </div>
            <p className="text-[11px] text-zinc-400">Church Guest / Remote Pastor Connection</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isJoined && (
            <div className="flex items-center gap-2 rounded-full border border-emerald-500/40 bg-emerald-950/60 px-3.5 py-1 text-xs font-bold text-emerald-300">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              LIVE ON AIR &bull; LOW LATENCY
            </div>
          )}
        </div>
      </header>

      {/* Main Call View */}
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center p-4">
        {!isJoined ? (
          /* Join Setup Card */
          <div className="flex w-full max-w-md flex-col gap-5 rounded-3xl border border-obsidian-700 bg-obsidian-900 p-6 shadow-2xl">
            <div className="text-center">
              <h2 className="text-lg font-black uppercase tracking-wider text-zinc-100">
                Join Sanctuary Broadcast
              </h2>
              <p className="mt-1 text-xs text-zinc-400">
                You are connecting as a remote guest speaker. Enter your name below to appear on the church live stream and projector.
              </p>
            </div>

            {/* Video Preview */}
            <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-obsidian-800 bg-black shadow-inner">
              <video
                ref={localVideoRef}
                autoPlay
                playsInline
                muted
                className="h-full w-full object-cover -scale-x-100"
              />
              <div className="absolute bottom-2 left-2 flex items-center gap-1.5 rounded-lg bg-black/70 px-2 py-1 text-[10px] font-bold text-zinc-300">
                <Camera className="h-3 w-3 text-emerald-400" />
                <span>Self Preview</span>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <div>
                <label className="block text-[11px] font-bold uppercase text-zinc-400">Your Full Name / Title:</label>
                <div className="mt-1 flex items-center gap-2 rounded-xl border border-obsidian-700 bg-obsidian-950 px-3 py-2 text-sm text-zinc-200 focus-within:border-emerald-500">
                  <User className="h-4 w-4 text-zinc-500" />
                  <input
                    type="text"
                    value={callerName}
                    onChange={(e) => setCallerName(e.target.value)}
                    placeholder="e.g. Pastor David (Guest Speaker)"
                    className="w-full bg-transparent outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-zinc-400">Location / Church Branch:</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Nairobi Sanctuary / Youth Dept"
                  className="w-full rounded-xl border border-obsidian-700 bg-obsidian-950 px-3 py-2 text-sm text-zinc-200 outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={handleJoinCall}
              className="flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-600 to-emerald-500 py-3 text-sm font-black uppercase tracking-wider text-obsidian-950 shadow-lg hover:from-emerald-500 hover:to-emerald-400 active:scale-95"
            >
              <Send className="h-4 w-4" />
              Connect to Studio Now
            </button>
          </div>
        ) : (
          /* In-Call Interface */
          <div className="flex w-full flex-col gap-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {/* Box 1: Return Feed from Church Program */}
              <div className="flex flex-col gap-2 rounded-2xl border border-obsidian-800 bg-obsidian-900 p-3 shadow-xl">
                <div className="flex items-center justify-between text-xs font-bold text-zinc-300">
                  <span className="flex items-center gap-1.5 text-gold-400">
                    <Radio className="h-3.5 w-3.5 animate-pulse" />
                    Return Feed: Sanctuary Program
                  </span>
                  <span className="font-mono text-[10px] text-zinc-500">HD 1080p</span>
                </div>
                <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-black">
                  <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-obsidian-950 to-blue-950/60 p-4 text-center">
                    <Sparkles className="h-8 w-8 text-gold-400 mb-2" />
                    <p className="text-xs font-black uppercase text-gold-300">Main Church Sanctuary Live Feed</p>
                    <p className="mt-1 text-[11px] text-zinc-400">Program Video return active</p>
                  </div>
                </div>
              </div>

              {/* Box 2: Your Guest Video Feed */}
              <div className="flex flex-col gap-2 rounded-2xl border-2 border-emerald-500/70 bg-obsidian-900 p-3 shadow-xl">
                <div className="flex items-center justify-between text-xs font-bold text-emerald-300">
                  <span className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                    Your Video (Sending to JUKWAA Studio)
                  </span>
                  <span className="font-mono text-[10px] text-emerald-400">{callerName}</span>
                </div>
                <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-black">
                  <video
                    ref={localVideoRef}
                    autoPlay
                    playsInline
                    muted
                    className={`h-full w-full object-cover -scale-x-100 ${videoMuted ? "hidden" : "block"}`}
                  />
                  {videoMuted && (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-obsidian-950 text-zinc-500">
                      <VideoOff className="h-10 w-10 text-red-400" />
                      <p className="mt-2 text-xs font-bold uppercase text-zinc-400">Camera Turned Off</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* In-Call Controls Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-obsidian-700 bg-obsidian-900/95 px-6 py-3.5 shadow-xl">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={toggleMic}
                  className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
                    audioMuted
                      ? "bg-red-600 text-white"
                      : "border border-obsidian-700 bg-obsidian-800 text-zinc-200 hover:bg-obsidian-700"
                  }`}
                >
                  {audioMuted ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4 text-emerald-400" />}
                  {audioMuted ? "Unmute Mic" : "Mute Mic"}
                </button>

                <button
                  type="button"
                  onClick={toggleVideo}
                  className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
                    videoMuted
                      ? "bg-red-600 text-white"
                      : "border border-obsidian-700 bg-obsidian-800 text-zinc-200 hover:bg-obsidian-700"
                  }`}
                >
                  {videoMuted ? <VideoOff className="h-4 w-4" /> : <Video className="h-4 w-4 text-emerald-400" />}
                  {videoMuted ? "Turn On Camera" : "Turn Off Camera"}
                </button>
              </div>

              <button
                type="button"
                onClick={handleLeaveCall}
                className="flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2 text-xs font-black uppercase tracking-wider text-white hover:bg-red-500"
              >
                <Phone className="h-4 w-4 rotate-[135deg]" />
                Leave Call
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};