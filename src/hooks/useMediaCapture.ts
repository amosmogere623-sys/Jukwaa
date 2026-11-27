import { useCallback, useEffect, useRef, useState } from "react";
import { AudioDevice, CameraDevice, RecordedClip } from "../types/broadcast";

export function useMediaCapture() {
  const [webcamStream, setWebcamStream] = useState<MediaStream | null>(null);
  const [screenStream, setScreenStream] = useState<MediaStream | null>(null);
  const [bibleAppStream, setBibleAppStream] = useState<MediaStream | null>(null);
  const [cameras, setCameras] = useState<CameraDevice[]>([]);
  const [audioInputs, setAudioInputs] = useState<AudioDevice[]>([]);
  const [selectedCameraId, setSelectedCameraId] = useState<string>("");
  const [selectedAudioId, setSelectedAudioId] = useState<string>("");
  const [micMuted, setMicMuted] = useState<boolean>(false);
  const [internalAudioEnabled, setInternalAudioEnabled] = useState<boolean>(true);
  const [audioLevel, setAudioLevel] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);

  // Offline Recording state (MediaRecorder -> Internal Storage)
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [recordingSeconds, setRecordingSeconds] = useState<number>(0);
  const [recordings, setRecordings] = useState<RecordedClip[]>([]);
  const [lastScanTime, setLastScanTime] = useState<Date>(new Date());
  const [isScanning, setIsScanning] = useState<boolean>(false);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const recSecondsRef = useRef<number>(0);

  const DEFAULT_HARDWARE_CAMERAS: CameraDevice[] = [
    { deviceId: "usb-hdmi-capture-01", label: "USB Video Capture (HDMI In / Cam Link)" },
    { deviceId: "integrated-webcam-01", label: "Integrated HD Webcam (Main Stage)" },
    { deviceId: "ptz-camera-01", label: "USB / NDI PTZ Sanctuary Camera" },
  ];

  const DEFAULT_HARDWARE_MICS: AudioDevice[] = [
    { deviceId: "mic-default-01", label: "Microphone (Realtek High Definition Audio)" },
    { deviceId: "mixer-line-in-01", label: "Church Mixer / USB Audio Interface (Line-In)" },
  ];

  const refreshDevices = useCallback(async () => {
    setIsScanning(true);
    setLastScanTime(new Date());

    if (!navigator.mediaDevices?.enumerateDevices) {
      setCameras(DEFAULT_HARDWARE_CAMERAS);
      setAudioInputs(DEFAULT_HARDWARE_MICS);
      setIsScanning(false);
      return;
    }

    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      let videoInputs = devices
        .filter((d) => d.kind === "videoinput")
        .map((d, idx) => ({
          deviceId: d.deviceId || `cam-${idx + 1}`,
          label: d.label && d.label.trim() !== ""
            ? d.label
            : idx === 0
            ? "USB Video Capture (HDMI In)"
            : `Camera ${idx + 1} (External Video)`,
        }));

      let mics = devices
        .filter((d) => d.kind === "audioinput")
        .map((d, idx) => ({
          deviceId: d.deviceId || `mic-${idx + 1}`,
          label: d.label && d.label.trim() !== ""
            ? d.label
            : idx === 0
            ? "Primary Microphone / Desk Mic"
            : `Audio Input ${idx + 1}`,
        }));

      // If browser security blocks labels or returned 0 devices, ensure fallbacks are ready
      if (videoInputs.length === 0) {
        videoInputs = DEFAULT_HARDWARE_CAMERAS;
      }
      if (mics.length === 0) {
        mics = DEFAULT_HARDWARE_MICS;
      }

      setCameras(videoInputs);
      setAudioInputs(mics);

      if (!selectedCameraId && videoInputs.length > 0) {
        setSelectedCameraId(videoInputs[0].deviceId);
      }
      if (!selectedAudioId && mics.length > 0) {
        setSelectedAudioId(mics[0].deviceId);
      }
    } catch {
      setCameras(DEFAULT_HARDWARE_CAMERAS);
      setAudioInputs(DEFAULT_HARDWARE_MICS);
    } finally {
      setTimeout(() => setIsScanning(false), 400);
    }
  }, [selectedCameraId, selectedAudioId]);

  useEffect(() => {
    refreshDevices();
    navigator.mediaDevices?.addEventListener("devicechange", refreshDevices);

    // Auto-scan on startup and every 5 seconds as requested
    const scanTimer = setInterval(() => {
      refreshDevices();
    }, 5000);

    return () => {
      clearInterval(scanTimer);
      navigator.mediaDevices?.removeEventListener("devicechange", refreshDevices);
    };
  }, [refreshDevices]);

  // Apply mic mute state to active webcam audio tracks
  useEffect(() => {
    if (!webcamStream) return;
    webcamStream.getAudioTracks().forEach((track) => {
      track.enabled = !micMuted;
    });
  }, [webcamStream, micMuted]);

  // Real-time VU meter from active webcam/mic stream
  useEffect(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }

    if (!webcamStream || webcamStream.getAudioTracks().length === 0 || micMuted) {
      setAudioLevel(0);
      return;
    }

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    audioCtxRef.current = ctx;

    const source = ctx.createMediaStreamSource(webcamStream);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    source.connect(analyser);

    const data = new Uint8Array(analyser.frequencyBinCount);
    const tick = () => {
      analyser.getByteFrequencyData(data);
      let sum = 0;
      for (let i = 0; i < data.length; i++) sum += data[i];
      const avg = sum / data.length;
      setAudioLevel(Math.min(100, Math.round((avg / 128) * 100)));
      rafRef.current = requestAnimationFrame(tick);
    };
    tick();

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      ctx.close().catch(() => {});
    };
  }, [webcamStream, micMuted]);

  // Recording timer
  useEffect(() => {
    if (!isRecording) return;
    const id = window.setInterval(() => {
      recSecondsRef.current += 1;
      setRecordingSeconds(recSecondsRef.current);
    }, 1000);
    return () => window.clearInterval(id);
  }, [isRecording]);

  const startWebcam = useCallback(
    async (deviceId?: string) => {
      setError(null);
      try {
        if (webcamStream) {
          webcamStream.getTracks().forEach((t) => t.stop());
        }
        const targetCam = deviceId || selectedCameraId;
        const stream = await navigator.mediaDevices.getUserMedia({
          video: targetCam
            ? { deviceId: { exact: targetCam }, width: { ideal: 1920 }, height: { ideal: 1080 } }
            : { width: { ideal: 1920 }, height: { ideal: 1080 } },
          audio: selectedAudioId ? { deviceId: { exact: selectedAudioId } } : true,
        });
        stream.getAudioTracks().forEach((t) => {
          t.enabled = !micMuted;
        });
        setWebcamStream(stream);
        await refreshDevices();
        return stream;
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Could not access webcam";
        setError(`Webcam error: ${msg}`);
        return null;
      }
    },
    [webcamStream, selectedCameraId, selectedAudioId, micMuted, refreshDevices]
  );

  const stopWebcam = useCallback(() => {
    if (webcamStream) {
      webcamStream.getTracks().forEach((t) => t.stop());
      setWebcamStream(null);
    }
  }, [webcamStream]);

  const startScreenShare = useCallback(async () => {
    setError(null);
    try {
      if (screenStream) {
        screenStream.getTracks().forEach((t) => t.stop());
      }
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { frameRate: { ideal: 30 } },
        audio: internalAudioEnabled,
      });
      const videoTrack = stream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.onended = () => {
          setScreenStream(null);
        };
      }
      setScreenStream(stream);
      return stream;
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Screen share cancelled";
      setError(`Screen share: ${msg}`);
      return null;
    }
  }, [screenStream, internalAudioEnabled]);

  const stopScreenShare = useCallback(() => {
    if (screenStream) {
      screenStream.getTracks().forEach((t) => t.stop());
      setScreenStream(null);
    }
  }, [screenStream]);

  const startBibleAppCapture = useCallback(async () => {
    setError(null);
    try {
      if (bibleAppStream) {
        bibleAppStream.getTracks().forEach((t) => t.stop());
      }
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { frameRate: { ideal: 30 } },
        audio: false,
      });
      const videoTrack = stream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.onended = () => {
          setBibleAppStream(null);
        };
      }
      setBibleAppStream(stream);
      return stream;
    } catch (err) {
      const msg = err instanceof Error ? err.message : "External Bible window capture cancelled";
      setError(`Bible App Capture: ${msg}`);
      return null;
    }
  }, [bibleAppStream]);

  const stopBibleAppCapture = useCallback(() => {
    if (bibleAppStream) {
      bibleAppStream.getTracks().forEach((t) => t.stop());
      setBibleAppStream(null);
    }
  }, [bibleAppStream]);

  const resetAllStreams = useCallback(() => {
    if (webcamStream) {
      webcamStream.getTracks().forEach((t) => t.stop());
      setWebcamStream(null);
    }
    if (screenStream) {
      screenStream.getTracks().forEach((t) => t.stop());
      setScreenStream(null);
    }
    if (bibleAppStream) {
      bibleAppStream.getTracks().forEach((t) => t.stop());
      setBibleAppStream(null);
    }
  }, [webcamStream, screenStream, bibleAppStream]);

  const startRecording = useCallback(() => {
    setError(null);
    const activeStream = screenStream || webcamStream;
    if (!activeStream) {
      setError("Start a Camera or Screen Share before recording to internal storage.");
      return;
    }

    try {
      const combined = new MediaStream();
      const videoTrack = (screenStream || webcamStream)?.getVideoTracks()[0];
      if (videoTrack) combined.addTrack(videoTrack);

      const audioTrack = webcamStream?.getAudioTracks()[0] || screenStream?.getAudioTracks()[0];
      if (audioTrack) combined.addTrack(audioTrack);

      chunksRef.current = [];
      const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
        ? "video/webm;codecs=vp9"
        : "video/webm";

      const recorder = new MediaRecorder(combined, { mimeType });
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mimeType });
        const url = URL.createObjectURL(blob);
        const now = new Date();
        const clip: RecordedClip = {
          id: `${Date.now()}`,
          name: `Jukwaa_Rec_${now.toLocaleTimeString().replace(/:/g, "-")}.webm`,
          url,
          durationSeconds: recSecondsRef.current,
          sizeBytes: blob.size,
          createdAt: now.toLocaleTimeString(),
        };
        setRecordings((prev) => [clip, ...prev]);
        setIsRecording(false);
        recSecondsRef.current = 0;
        setRecordingSeconds(0);
      };

      recSecondsRef.current = 0;
      setRecordingSeconds(0);
      recorder.start(1000);
      recorderRef.current = recorder;
      setIsRecording(true);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Could not start recording";
      setError(`Recording error: ${msg}`);
    }
  }, [webcamStream, screenStream]);

  const stopRecording = useCallback(() => {
    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      recorderRef.current.stop();
    }
  }, []);

  const deleteRecording = useCallback((id: string) => {
    setRecordings((prev) => {
      const target = prev.find((r) => r.id === id);
      if (target) URL.revokeObjectURL(target.url);
      return prev.filter((r) => r.id !== id);
    });
  }, []);

  return {
    webcamStream,
    screenStream,
    bibleAppStream,
    cameras,
    audioInputs,
    selectedCameraId,
    setSelectedCameraId,
    selectedAudioId,
    setSelectedAudioId,
    micMuted,
    setMicMuted,
    internalAudioEnabled,
    setInternalAudioEnabled,
    audioLevel,
    error,
    clearError: () => setError(null),
    startWebcam,
    stopWebcam,
    startScreenShare,
    stopScreenShare,
    startBibleAppCapture,
    stopBibleAppCapture,
    resetAllStreams,
    refreshDevices,
    lastScanTime,
    isScanning,
    isRecording,
    recordingSeconds,
    recordings,
    startRecording,
    stopRecording,
    deleteRecording,
  };
}
