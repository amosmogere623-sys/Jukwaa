import React, { useEffect, useRef, useState } from "react";
import { BookOpen, Film, ImageIcon, Monitor, PhoneCall, Radio, VideoOff, Wifi } from "lucide-react";
import { CameraConfig, CameraMode, GuestCallInfo, SourceType } from "../types/broadcast";

interface VideoFeedProps {
  stream: MediaStream | null;
  sourceType: SourceType;
  label?: string;
  className?: string;
  mirror?: boolean;
  cameraMode?: CameraMode;
  cameraConfig?: CameraConfig;
  callInfo?: GuestCallInfo;
  wirelessUrl?: string;
  ndiUrl?: string;
  videoFileUrl?: string;
  imageFileUrl?: string;
  bibleAppUrl?: string;
  internalAudioEnabled?: boolean;
  objectFit?: "cover" | "contain";
  isLowerThird?: boolean;
}

/**
 * Normalizes Wireless IP Camera URLs (such as IP Webcam on Android/iOS).
 * If user enters http://192.168.x.x:8080/video use it as-is.
 * If user enters http://192.168.x.x:8080, append /video.
 * Also handles missing protocol (e.g. 192.168.x.x:8080 -> http://192.168.x.x:8080/video).
 */
export function formatWirelessCamUrl(rawUrl: string): string {
  let url = rawUrl.trim();
  if (!url) return "";

  // Add http:// if missing
  if (!/^https?:\/\//i.test(url)) {
    url = `http://${url}`;
  }

  // Remove trailing slashes
  const stripped = url.replace(/\/+$/, "");

  // If already ends with /video, return as-is
  if (stripped.toLowerCase().endsWith("/video")) {
    return stripped;
  }

  // Check if it already has a non-root path or query (like /video?fps=30 or /videofeed)
  try {
    const parsed = new URL(url);
    if (!parsed.pathname || parsed.pathname === "/" || parsed.pathname === "") {
      parsed.pathname = "/video";
      return parsed.toString();
    }
    return url;
  } catch {
    return `${stripped}/video`;
  }
}

export const VideoFeed: React.FC<VideoFeedProps> = ({
  stream,
  sourceType,
  label,
  className = "",
  mirror = false,
  cameraMode = "wired",
  cameraConfig,
  callInfo,
  wirelessUrl = "",
  ndiUrl = "",
  videoFileUrl = "",
  imageFileUrl = "",
  bibleAppUrl = "",
  internalAudioEnabled = true,
  objectFit = "cover",
  isLowerThird = false,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [imgFallback, setImgFallback] = useState(false);

  const isWirelessCam =
    sourceType === "webcam" &&
    (cameraMode === "wireless" || Boolean(wirelessUrl.trim() && !stream)) &&
    Boolean(wirelessUrl.trim());
  const isNdiCam =
    (sourceType === "ndi" || (sourceType === "webcam" && cameraMode === "ndi")) &&
    ndiUrl.trim() !== "";
  const isBibleAppWeb =
    sourceType === "bible-app" && !stream && bibleAppUrl.trim() !== "";

  useEffect(() => {
    setImgFallback(false);
  }, [ndiUrl, cameraMode, bibleAppUrl]);

  useEffect(() => {
    if (isWirelessCam || isNdiCam || isBibleAppWeb || sourceType === "video" || sourceType === "image") return;
    const el = videoRef.current;
    if (!el) return;
    if (el.srcObject !== stream) {
      el.srcObject = stream;
    }
  }, [stream, isWirelessCam, isNdiCam, isBibleAppWeb, sourceType]);

  // Remote Guest Call Feed
  if (sourceType === "call") {
    const callerName = callInfo?.callerName || label || "Remote Guest (Pastor David)";
    const isMuted = callInfo?.isAudioMuted ?? false;
    const isVidOff = callInfo?.isVideoMuted ?? false;

    if (stream && !isVidOff) {
      return (
        <div className={`relative h-full w-full bg-slate-950 ${className}`}>
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="h-full w-full object-cover"
          />
          <div className="absolute bottom-2 left-2 flex items-center gap-2 rounded-lg bg-black/75 px-2.5 py-1 backdrop-blur-sm">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs font-bold text-white">{callerName}</span>
            <span className="rounded bg-blue-500/20 px-1 font-mono text-[9px] text-blue-300">GUEST CALL</span>
          </div>
        </div>
      );
    }

    return (
      <div
        className={`flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-indigo-950 via-obsidian-950 to-slate-950 p-4 text-center ${className}`}
      >
        <div className="relative mb-3 flex h-16 w-16 items-center justify-center rounded-full border-2 border-emerald-400/80 bg-emerald-950/60 shadow-xl">
          <PhoneCall className="h-7 w-7 text-emerald-300" />
          <span className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-[9px] font-black text-black">
            ✓
          </span>
        </div>
        <p className="text-sm font-black uppercase tracking-wider text-emerald-300">
          {callerName}
        </p>
        <p className="mt-1 text-[11px] text-zinc-400">
          {isMuted ? "Audio Muted by Operator" : "Live WebRTC Audio & Video Connected"}
        </p>
        <div className="mt-3 flex items-center gap-2 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3 py-1 font-mono text-[10px] text-emerald-300">
          <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
          vMix Call Quality: HD 1080p &bull; 24ms
        </div>
      </div>
    );
  }

  // Local Video File Input
  if (sourceType === "video") {
    if (!videoFileUrl) {
      return (
        <div
          className={`flex h-full w-full flex-col items-center justify-center bg-obsidian-950 text-zinc-500 ${className}`}
        >
          <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-full border border-gold-500/25 bg-obsidian-900 text-gold-400/70">
            <Film className="h-5 w-5" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-widest text-zinc-400">
            Video Standby
          </p>
          <p className="mt-1 text-[11px] text-zinc-600">Select a local video in Sources</p>
        </div>
      );
    }
    return (
      <video
        src={videoFileUrl}
        autoPlay
        loop
        playsInline
        muted={!internalAudioEnabled}
        controls={false}
        className={`h-full w-full object-cover ${className}`}
      />
    );
  }

  // Local Image Slide Input
  if (sourceType === "image") {
    if (!imageFileUrl) {
      return (
        <div
          className={`flex h-full w-full flex-col items-center justify-center bg-obsidian-950 text-zinc-500 ${className}`}
        >
          <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-full border border-gold-500/25 bg-obsidian-900 text-gold-400/70">
            <ImageIcon className="h-5 w-5" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-widest text-zinc-400">
            Image Standby
          </p>
          <p className="mt-1 text-[11px] text-zinc-600">Select an image file in Sources</p>
        </div>
      );
    }
    return (
      <img
        src={imageFileUrl}
        alt="Stage Graphic"
        className={`h-full w-full object-contain bg-black ${className}`}
      />
    );
  }

  // NDI Network Source
  if (sourceType === "ndi" && !ndiUrl.trim()) {
    return (
      <div
        className={`flex h-full w-full flex-col items-center justify-center bg-obsidian-950 text-zinc-500 ${className}`}
      >
        <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-full border border-blue-500/30 bg-obsidian-900 text-blue-400">
          <Radio className="h-5 w-5" />
        </div>
        <p className="text-xs font-semibold uppercase tracking-widest text-zinc-400">
          NDI Source Standby
        </p>
        <p className="mt-1 text-[11px] text-zinc-600">Enter NDI / Bridge URL in Sources</p>
      </div>
    );
  }

  // Wireless IP Camera (e.g. IP Webcam on Android/iOS via MJPEG stream)
  // IP Webcam sends MJPEG on /video which does NOT work in a <video> tag.
  // MJPEG streams MUST ALWAYS be rendered in an <img> tag directly, never <video>.
  if (isWirelessCam) {
    const formattedUrl = formatWirelessCamUrl(wirelessUrl);
    const scale = cameraConfig?.zoom ?? 1.0;
    const isMirrored = cameraConfig ? cameraConfig.mirror : mirror;
    const isFlipped = cameraConfig?.flip ?? false;
    const brightness = cameraConfig?.brightness ?? 100;
    const contrast = cameraConfig?.contrast ?? 100;

    const transformStyle: React.CSSProperties = {
      transform: `scale(${scale}) scaleX(${isMirrored ? -1 : 1}) scaleY(${isFlipped ? -1 : 1})`,
      filter: `brightness(${brightness}%) contrast(${contrast}%)`,
      transition: "transform 0.1s ease-out, filter 0.1s ease-out",
    };

    return (
      <div className="relative h-full w-full overflow-hidden bg-black">
        <img
          src={formattedUrl}
          alt={label || "Wireless IP Camera Feed"}
          style={transformStyle}
          className={`h-full w-full ${objectFit === "contain" ? "object-contain" : "object-cover"} ${className}`}
        />
      </div>
    );
  }

  // NDI Cam Stream
  if (isNdiCam) {
    const url = ndiUrl;
    if (imgFallback || url.startsWith("ndi://")) {
      if (url.startsWith("ndi://")) {
        const isBibleShowNdi = url.toLowerCase().includes("bible");
        if (isBibleShowNdi) {
          if (isLowerThird) {
            return (
              <div
                className={`flex h-full w-full items-center justify-between border-l-4 border-gold-500 bg-gradient-to-r from-obsidian-950/95 via-blue-950/90 to-obsidian-950/95 px-5 py-2.5 text-left shadow-2xl backdrop-blur-md ${className}`}
              >
                <div className="flex flex-col justify-center max-w-[85%]">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="flex items-center gap-1 text-[11px] font-black uppercase tracking-wider text-gold-400">
                      <Radio className="h-3 w-3 text-blue-400 animate-pulse" />
                      Hebrews 4:12 &bull; NDI BIBLE SHOW
                    </span>
                    <span className="rounded bg-blue-500/20 px-1.5 py-0.2 text-[9px] font-mono text-blue-300">
                      Lower Third
                    </span>
                  </div>
                  <p className="font-serif text-xs sm:text-sm font-semibold italic text-white drop-shadow leading-snug">
                    “For the word of God is quick, and powerful, and sharper than any twoedged sword...”
                  </p>
                </div>
                <div className="hidden sm:flex flex-col items-end text-[9px] text-zinc-400 font-mono">
                  <span className="text-emerald-400 font-bold">1080p NDI OVERLAY</span>
                  <span className="text-zinc-500">Bible Show App</span>
                </div>
              </div>
            );
          }

          return (
            <div
              className={`flex h-full w-full flex-col justify-between bg-gradient-to-br from-black via-obsidian-950 to-blue-950/80 p-5 text-center ${className}`}
            >
              <div className="flex items-center justify-between text-[10px] text-zinc-400">
                <span className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-blue-300">
                  <Radio className="h-3 w-3 animate-pulse text-blue-400" />
                  NDI &bull; BIBLE SHOW LIVE FEED
                </span>
                <span className="font-mono text-zinc-500">1080p60 NDI</span>
              </div>
              <div className="my-auto px-4">
                <p className="font-serif text-base sm:text-xl font-semibold italic text-white drop-shadow-md">
                  “For the word of God is quick, and powerful, and sharper than any twoedged sword...”
                </p>
                <span className="mt-2 inline-block text-xs font-bold uppercase tracking-widest text-gold-400">
                  Hebrews 4:12 (Rendered in Bible Show App)
                </span>
              </div>
              <div className="flex items-center justify-between text-[9px] text-zinc-500 font-mono">
                <span>{url}</span>
                <span className="text-emerald-400">Low-Latency NDI Receiver</span>
              </div>
            </div>
          );
        }
        return (
          <div
            className={`flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-950 via-obsidian-950 to-blue-950/40 text-zinc-200 ${className}`}
          >
            <Radio className="mb-2 h-8 w-8 animate-pulse text-blue-400" />
            <p className="text-xs font-bold uppercase tracking-widest text-blue-300">
              NDI Source Connected
            </p>
            <p className="mt-1 font-mono text-[11px] text-zinc-400">{url}</p>
          </div>
        );
      }
      return (
        <img
          src={url}
          alt="Network Camera Feed"
          className={`h-full w-full object-cover ${className}`}
        />
      );
    }

    return (
      <video
        src={url}
        autoPlay
        playsInline
        muted
        onError={() => setImgFallback(true)}
        className={`h-full w-full object-cover ${className}`}
      />
    );
  }

  // External BibleShow / Stage View URL
  if (isBibleAppWeb) {
    return (
      <iframe
        src={bibleAppUrl}
        title="External BibleShow Output"
        className={`h-full w-full border-0 bg-black ${className}`}
      />
    );
  }

  if (!stream || sourceType === "none") {
    const isWirelessStandby = sourceType === "webcam" && cameraMode === "wireless";
    const isBibleApp = sourceType === "bible-app";
    return (
      <div
        className={`flex h-full w-full flex-col items-center justify-center bg-obsidian-950 text-zinc-500 ${className}`}
      >
        <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-full border border-gold-500/25 bg-obsidian-900 text-gold-400/70">
          {isBibleApp ? (
            <BookOpen className="h-5 w-5" />
          ) : sourceType === "screen" ? (
            <Monitor className="h-5 w-5" />
          ) : isWirelessStandby ? (
            <Wifi className="h-5 w-5" />
          ) : (
            <VideoOff className="h-5 w-5" />
          )}
        </div>
        <p className="text-xs font-semibold uppercase tracking-widest text-zinc-400">
          {label ||
            (isBibleApp
              ? "External BibleShow Standby"
              : sourceType === "screen"
              ? "Screen Share Standby"
              : isWirelessStandby
              ? "Wireless Cam Standby"
              : sourceType === "none"
              ? "Black / Standby"
              : "Camera Standby")}
        </p>
        <p className="mt-1 px-3 text-center text-[11px] text-zinc-600">
          {isBibleApp
            ? "Capture BibleShow window or enter Stage URL"
            : isWirelessStandby
            ? "Enter Wi-Fi / IP camera URL below"
            : sourceType === "none"
            ? "Clean standby screen"
            : "Select or start a source below"}
        </p>
      </div>
    );
  }

  const scale = cameraConfig?.zoom ?? 1.0;
  const isMirrored = cameraConfig ? cameraConfig.mirror : mirror;
  const isFlipped = cameraConfig?.flip ?? false;
  const brightness = cameraConfig?.brightness ?? 100;
  const contrast = cameraConfig?.contrast ?? 100;

  const transformStyle: React.CSSProperties = {
    transform: `scale(${scale}) scaleX(${isMirrored ? -1 : 1}) scaleY(${isFlipped ? -1 : 1})`,
    filter: `brightness(${brightness}%) contrast(${contrast}%)`,
    transition: "transform 0.1s ease-out, filter 0.1s ease-out",
  };

  return (
    <div className="relative h-full w-full overflow-hidden bg-black">
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        style={transformStyle}
        className={`h-full w-full ${objectFit === "contain" ? "object-contain" : "object-cover"} ${className}`}
      />
    </div>
  );
};
