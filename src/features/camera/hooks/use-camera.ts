"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";

import {
  cameraStateFromEnvironment,
  cameraStateFromError,
  initialCameraState,
  type CameraState,
} from "@/features/camera/domain/camera-state";

export interface CameraController {
  state: CameraState;
  stream: MediaStream | null;
  videoRef: RefObject<HTMLVideoElement | null>;
  devices: MediaDeviceInfo[];
  mirror: boolean;
  selectedDeviceId: string;
  start: (deviceId?: string) => Promise<boolean>;
  stop: () => void;
  refreshDevices: () => Promise<void>;
  setMirror: (mirror: boolean) => void;
  selectDevice: (deviceId: string) => void;
}

function stopStreamTracks(stream: MediaStream): void {
  for (const track of stream.getTracks()) {
    track.stop();
  }
}

export function useCamera(): CameraController {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const requestIdRef = useRef(0);
  const mountedRef = useRef(false);
  const [state, setState] = useState<CameraState>(initialCameraState);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [mirror, setMirrorState] = useState<boolean>(true);
  const [selectedDeviceId, setSelectedDeviceId] = useState("");

  const stop = useCallback(() => {
    requestIdRef.current += 1;
    const current = streamRef.current;

    if (current) {
      stopStreamTracks(current);
    }

    streamRef.current = null;
    setStream(null);

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    setState(initialCameraState);
  }, []);

  const start = useCallback(async (deviceId?: string): Promise<boolean> => {
    if (typeof window === "undefined" || !window.isSecureContext) {
      setState(cameraStateFromEnvironment(false));
      return false;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      setState("error");
      return false;
    }

    setState("izin-belum");
    const requestId = requestIdRef.current + 1;
    requestIdRef.current = requestId;

    try {
      const current = streamRef.current;
      if (current) {
        stopStreamTracks(current);
      }

      const media = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: deviceId ? { deviceId: { exact: deviceId } } : { facingMode: "user" },
      });

      if (!mountedRef.current || requestId !== requestIdRef.current) {
        stopStreamTracks(media);
        return false;
      }

      streamRef.current = media;
      setStream(media);

      if (videoRef.current) {
        videoRef.current.srcObject = media;
        await videoRef.current.play();
      }

      setState("siap");
      try {
        setDevices(await navigator.mediaDevices.enumerateDevices());
      } catch {
        // Kamera aktif tetap berjalan bila daftar perangkat tidak dapat dibaca.
      }
      return true;
    } catch (error) {
      const current = streamRef.current;
      if (current) {
        stopStreamTracks(current);
      }
      streamRef.current = null;
      setStream(null);
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
      if (mountedRef.current && requestId === requestIdRef.current) {
        setState(cameraStateFromError(error));
      }
      return false;
    }
  }, []);

  const refreshDevices = useCallback(async (): Promise<void> => {
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.enumerateDevices) {
      return;
    }

    try {
      const found = await navigator.mediaDevices.enumerateDevices();
      setDevices(found);
    } catch {
      setDevices([]);
    }
  }, []);

  const setMirror = useCallback((nextMirror: boolean): void => {
    setMirrorState(nextMirror);
  }, []);

  const selectDevice = useCallback((deviceId: string): void => {
    setSelectedDeviceId(deviceId);
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    function handleVisibilityChange(): void {
      if (document.visibilityState === "hidden") {
        stop();
      }
    }

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [stop]);

  useEffect(() => {
    return () => {
      requestIdRef.current += 1;
      const current = streamRef.current;
      if (current) {
        stopStreamTracks(current);
      }
      streamRef.current = null;
    };
  }, []);

  return {
    state,
    stream,
    videoRef,
    devices,
    mirror,
    selectedDeviceId,
    start,
    stop,
    refreshDevices,
    setMirror,
    selectDevice,
  };
}
