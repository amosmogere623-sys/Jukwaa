import React, { useState } from "react";
import {
  Check,
  Copy,
  ExternalLink,
  Mic,
  MicOff,
  Phone,
  PhoneCall,
  PhoneIncoming,
  Radio,
  Sparkles,
  Users,
  Video,
  VideoOff,
  X,
} from "lucide-react";
import { GuestCallInfo } from "../types/broadcast";

interface GuestCallManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeCalls: GuestCallInfo[];
  onSimulateCall: (name?: string) => void;
  onToggleMuteAudio: (id: string) => void;
  onToggleMuteVideo: (id: string) => void;
  onDisconnectCall: (id: string) => void;
  onSendCallToPrepare: (call: GuestCallInfo, layout: "fullscreen" | "side-by-side" | "pip") => void;
}

export const GuestCallManagerModal: React.FC<GuestCallManagerModalProps> = ({
  isOpen,
  onClose,
  activeCalls,
  onSimulateCall,
  onToggleMuteAudio,
  onToggleMuteVideo,
  onDisconnectCall,
  onSendCallToPrepare,
}) => {
  const [copied, setCopied] = useState<boolean>(false);
  const inviteUrl = `${window.location.origin}${window.location.pathname}?call=guest&room=church-studio-1`;

  if (!isOpen) return null;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(inviteUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="flex w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-obsidian-700 bg-obsidian-900 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-obsidian-800 bg-obsidian-950 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-500/40 bg-emerald-500/10 text-emerald-400">
              <PhoneCall className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-black uppercase tracking-wider text-emerald-300">
                vMix Call-In & Guest Manager
              </h2>
              <p className="text-[11px] text-zinc-400">
                Receive remote pastors, guest speakers, or testimonies via web link
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-zinc-400 hover:bg-obsidian-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex flex-col gap-5 p-6">
          {/* Invite Link Card */}
          <div className="flex flex-col gap-2 rounded-2xl border border-emerald-500/30 bg-emerald-950/20 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                Guest Invite Link (Send to Remote Caller)
              </span>
              <span className="text-[10px] text-zinc-400">No software required for guest</span>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={inviteUrl}
                className="w-full rounded-xl border border-obsidian-700 bg-obsidian-950 px-3 py-2 font-mono text-xs text-zinc-300 select-all outline-none"
              />
              <button
                type="button"
                onClick={handleCopyLink}
                className="flex shrink-0 items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-black uppercase tracking-wider text-obsidian-950 shadow hover:bg-emerald-400 active:scale-95"
              >
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copied ? "Copied!" : "Copy Link"}
              </button>
            </div>
            <div className="flex items-center justify-between pt-1">
              <p className="text-[11px] text-zinc-400">
                Caller opens this in Chrome, Edge, Safari, or on mobile to join live.
              </p>
              <a
                href={inviteUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1 text-[11px] font-bold text-gold-400 hover:underline"
              >
                <ExternalLink className="h-3 w-3" />
                Test in new tab
              </a>
            </div>
          </div>

          {/* Active Calls List */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="text-xs font-black uppercase tracking-wider text-zinc-300">
                Connected Callers ({activeCalls.length}):
              </label>
              <button
                type="button"
                onClick={() => onSimulateCall("Pastor David (Remote Church Branch)")}
                className="flex items-center gap-1.5 rounded-lg border border-gold-500/40 bg-gold-500/10 px-2.5 py-1 text-[10px] font-bold text-gold-300 hover:bg-gold-500/20"
                title="Test feature without a second device"
              >
                <PhoneIncoming className="h-3 w-3" />
                Simulate Incoming Call
              </button>
            </div>

            {activeCalls.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-obsidian-800 p-8 text-center text-zinc-500">
                <Users className="h-8 w-8 text-zinc-600" />
                <p className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                  No Guest Calls Currently Connected
                </p>
                <p className="max-w-sm text-[11px] text-zinc-600">
                  Share the invite link above, or click "Simulate Incoming Call" to test guest mixing in Prepare and Program.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {activeCalls.map((call) => (
                  <div
                    key={call.id}
                    className="flex flex-col gap-3 rounded-2xl border-2 border-emerald-500/60 bg-obsidian-950 p-4 shadow-lg"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400">
                          <Radio className="h-4 w-4 animate-pulse" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-black text-zinc-100">{call.callerName}</span>
                            <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-[9px] font-bold uppercase text-emerald-300">
                              Connected
                            </span>
                          </div>
                          <p className="text-[10px] text-zinc-400 font-mono">
                            {call.location} &bull; Joined at {call.connectedAt} &bull; 1080p Low-Latency
                          </p>
                        </div>
                      </div>

                      {/* Controls: Mute/Unmute Audio & Video */}
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onToggleMuteAudio(call.id)}
                          className={`rounded-lg p-2 text-xs font-bold transition ${
                            call.isAudioMuted
                              ? "bg-red-600 text-white"
                              : "border border-obsidian-700 bg-obsidian-800 text-zinc-300 hover:text-white"
                          }`}
                          title={call.isAudioMuted ? "Unmute caller audio" : "Mute caller audio"}
                        >
                          {call.isAudioMuted ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4 text-emerald-400" />}
                        </button>

                        <button
                          type="button"
                          onClick={() => onToggleMuteVideo(call.id)}
                          className={`rounded-lg p-2 text-xs font-bold transition ${
                            call.isVideoMuted
                              ? "bg-red-600 text-white"
                              : "border border-obsidian-700 bg-obsidian-800 text-zinc-300 hover:text-white"
                          }`}
                          title={call.isVideoMuted ? "Turn on caller video" : "Turn off caller video"}
                        >
                          {call.isVideoMuted ? <VideoOff className="h-4 w-4" /> : <Video className="h-4 w-4 text-emerald-400" />}
                        </button>

                        <button
                          type="button"
                          onClick={() => onDisconnectCall(call.id)}
                          className="rounded-lg border border-red-500/40 bg-red-950/40 p-2 text-red-300 hover:bg-red-600 hover:text-white"
                          title="Disconnect caller"
                        >
                          <Phone className="h-4 w-4 rotate-[135deg]" />
                        </button>
                      </div>
                    </div>

                    {/* Routing to Prepare with layout choice */}
                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-obsidian-800 pt-3">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                        Put Caller into PREPARE as:
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onSendCallToPrepare(call, "fullscreen")}
                          className="rounded-lg border border-obsidian-700 bg-obsidian-800 px-3 py-1.5 text-xs font-bold text-zinc-200 hover:border-emerald-500 hover:text-emerald-300"
                        >
                          Fullscreen Caller
                        </button>
                        <button
                          type="button"
                          onClick={() => onSendCallToPrepare(call, "side-by-side")}
                          className="flex items-center gap-1.5 rounded-lg border border-emerald-500/60 bg-emerald-500/15 px-3 py-1.5 text-xs font-black uppercase text-emerald-300 hover:bg-emerald-500/25"
                        >
                          <Sparkles className="h-3 w-3" />
                          Side-by-Side (50/50 with Cam)
                        </button>
                        <button
                          type="button"
                          onClick={() => onSendCallToPrepare(call, "pip")}
                          className="rounded-lg border border-obsidian-700 bg-obsidian-800 px-3 py-1.5 text-xs font-bold text-zinc-200 hover:border-emerald-500 hover:text-emerald-300"
                        >
                          PiP Corner
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 border-t border-obsidian-800 bg-obsidian-950 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-obsidian-700 bg-obsidian-800 px-5 py-2 text-xs font-bold text-zinc-300 hover:bg-obsidian-700"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};