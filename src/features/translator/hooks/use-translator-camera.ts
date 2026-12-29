"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { useCamera } from "@/features/camera/hooks/use-camera";
import {
  loadHandLandmarker,
  type HandLandmarkerLoad,
  type LandmarkerLike,
} from "@/lib/ml/landmarker";

export interface TranslatorCameraController {
  stream: MediaStream | null;
  videoRef: ReturnType<typeof useCamera>["videoRef"];
  devices: MediaDeviceInfo[];
  mirror: boolean;
  selectedDeviceId: string;
  cameraState: ReturnType<typeof useCamera>["state"];
  loadingModel: boolean;
  modelProgress: number | null;
  trackingFailed: boolean;
  environmentBlocked: boolean;
  landmarkerActive: LandmarkerLike | null;
  startCamera: () => Promise<void>;
  stopCamera: () => void;
  selectDevice: (deviceId: string) => void;
  setMirror: (mirror: boolean) => void;
  markInsecure: () => void;
  markTrackingError: () => void;
}

/**
 * Mengatur siklus hidup kamera + HandLandmarker untuk halaman Translator:
 * memuat model sekali, memulai/menghentikan stream, membersihkan track dan
 * landmarker saat unmount atau tab tersembunyi (lewat `useCamera`).
 */
export function useTranslatorCamera(): TranslatorCameraController {
  const {
    state: cameraState,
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
  } = useCamera();
  const [landmarker, setLandmarker] = useState<HandLandmarkerLoad | null>(null);
  const [loadingModel, setLoadingModel] = useState(false);
  const [modelProgress, setModelProgress] = useState<number | null>(null);
  const [trackingFailed, setTrackingFailed] = useState(false);
  const [environmentBlocked, setEnvironmentBlocked] = useState(false);
  const mountedRef = useRef(false);
  const requestIdRef = useRef(0);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      requestIdRef.current += 1;
    };
  }, []);

  useEffect(() => {
    return () => {
      landmarker?.dispose();
    };
  }, [landmarker]);

  useEffect(() => {
    document.documentElement.dataset.cameraActive = String(Boolean(stream));
    return () => {
      delete document.documentElement.dataset.cameraActive;
    };
  }, [stream]);

  useEffect(() => {
    void refreshDevices();
    const mediaDevices = navigator.mediaDevices;
    if (!mediaDevices?.addEventListener) return;

    const handleDeviceChange = (): void => {
      void refreshDevices();
    };
    mediaDevices.addEventListener("devicechange", handleDeviceChange);
    return () => mediaDevices.removeEventListener("devicechange", handleDeviceChange);
  }, [refreshDevices]);

  const startCamera = useCallback(async (): Promise<void> => {
    if (!window.isSecureContext) {
      setEnvironmentBlocked(true);
      return;
    }

    const requestId = requestIdRef.current + 1;
    requestIdRef.current = requestId;
    setTrackingFailed(false);
    setLoadingModel(true);
    setModelProgress(null);

    let created = false;
    try {
      let loaded = landmarker;
      if (!loaded) {
        loaded = await loadHandLandmarker(undefined, (percent) => {
          if (mountedRef.current && requestId === requestIdRef.current) {
            setModelProgress(percent);
          }
        });
        created = true;
        if (!mountedRef.current || requestId !== requestIdRef.current) {
          loaded.dispose();
          return;
        }
        setLandmarker(loaded);
      }

      if (!mountedRef.current || requestId !== requestIdRef.current) {
        return;
      }
      setLoadingModel(false);
      const started = await start(selectedDeviceId || undefined);
      if ((!started || requestId !== requestIdRef.current) && created) {
        // Mengosongkan state memicu cleanup effect yang menutup landmarker.
        setLandmarker(null);
      }
    } catch {
      if (mountedRef.current && requestId === requestIdRef.current) {
        setLoadingModel(false);
        setTrackingFailed(true);
      }
    }
  }, [landmarker, selectedDeviceId, start]);

  const stopCamera = useCallback((): void => {
    requestIdRef.current += 1;
    setLoadingModel(false);
    stop();
  }, [stop]);

  const markInsecure = useCallback((): void => {
    setEnvironmentBlocked(true);
  }, []);

  const markTrackingError = useCallback((): void => {
    setTrackingFailed(true);
  }, []);

  return {
    stream,
    videoRef,
    devices,
    mirror,
    selectedDeviceId,
    cameraState,
    loadingModel,
    modelProgress,
    trackingFailed,
    environmentBlocked,
    landmarkerActive: stream && !trackingFailed ? (landmarker?.landmarker ?? null) : null,
    startCamera,
    stopCamera,
    selectDevice,
    setMirror,
    markInsecure,
    markTrackingError,
  };
}
