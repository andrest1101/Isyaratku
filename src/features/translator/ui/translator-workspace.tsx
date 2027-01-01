"use client";

import { LockKeyhole } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { Reveal } from "@/components/motion/reveal";
import { cameraContent } from "@/content/id/camera";
import { translatorContent } from "@/content/id/translator";
import type { CameraState } from "@/features/camera/domain/camera-state";
import { CameraPermissionDialog } from "@/features/camera/ui/camera-permission-dialog";
import { useSettingsStore } from "@/features/settings/data/settings-store";
import { useSettingsHydrated } from "@/features/settings/hooks/use-settings-hydrated";
import type { Sensitivity } from "@/features/translator/domain/commit-engine";
import {
  classifyShortcutTarget,
  resolveTranslatorShortcut,
} from "@/features/translator/domain/shortcuts";
import { useModelClassifier } from "@/features/translator/hooks/use-model-classifier";
import { useSpeech } from "@/features/translator/hooks/use-speech";
import { useTranslator } from "@/features/translator/hooks/use-translator";
import { useTranslatorCamera } from "@/features/translator/hooks/use-translator-camera";
import { cn } from "@/lib/utils";

import { ModelStatusNotice } from "./model-status-notice";
import { ResultPanel } from "./result-panel";
import { TranslatorSettings } from "./translator-settings";
import { TranslatorStage } from "./translator-stage";

export function TranslatorWorkspace() {
  const camera = useTranslatorCamera();
  const { model, retry: retryModel } = useModelClassifier();
  const [permissionOpen, setPermissionOpen] = useState(false);
  const settings = useSettingsStore((state) => state.settings);
  const updateSettings = useSettingsStore((state) => state.update);
  const settingsHydrated = useSettingsHydrated();
  const [showTips, setShowTips] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [copiedFor, setCopiedFor] = useState<string | null>(null);
  const [failedFor, setFailedFor] = useState<string | null>(null);
  const workspaceRef = useRef<HTMLElement | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const { availability: speechAvailability, speak } = useSpeech();

  const translator = useTranslator({
    video: camera.videoRef,
    landmarker: camera.landmarkerActive,
    classifier: model.status === "ready" ? model.classifier : null,
    sensitivity: settings.sensitivity,
    autoSpace: settings.autoSpace,
    onTrackingError: camera.markTrackingError,
  });

  const setCameraMirror = camera.setMirror;
  const setCameraDevice = camera.selectDevice;

  useEffect(() => {
    if (!settingsHydrated) return;
    setCameraMirror(settings.mirror);
    if (settings.cameraDeviceId) {
      setCameraDevice(settings.cameraDeviceId);
    }
  }, [
    settings.cameraDeviceId,
    settings.mirror,
    settingsHydrated,
    setCameraDevice,
    setCameraMirror,
  ]);

  const handleSensitivityChange = useCallback(
    (next: Sensitivity): void => {
      updateSettings({ sensitivity: next });
    },
    [updateSettings],
  );

  const handleMirrorChange = useCallback(
    (next: boolean): void => {
      setCameraMirror(next);
      updateSettings({ mirror: next });
    },
    [setCameraMirror, updateSettings],
  );

  const handleSelectDevice = useCallback(
    (deviceId: string): void => {
      setCameraDevice(deviceId);
      updateSettings({ cameraDeviceId: deviceId });
    },
    [setCameraDevice, updateSettings],
  );
  const {
    handCount,
    lowLight,
    prediction,
    predictionFailed,
    announcement,
    text,
    appendSpace,
    removeLastCharacter,
    clearText,
    subscribe,
    getHands,
  } = translator;

  const state = useMemo<CameraState>(() => {
    if (camera.environmentBlocked) return "tidak-aman";
    if (camera.trackingFailed) return "error";
    if (camera.loadingModel) return "memuat-model";
    if (camera.cameraState === "siap" && lowLight) return "cahaya-kurang";
    if (camera.cameraState === "siap" && handCount === 0) return "tidak-ada-tangan";
    return camera.cameraState;
  }, [
    camera.cameraState,
    camera.environmentBlocked,
    camera.loadingModel,
    camera.trackingFailed,
    handCount,
    lowLight,
  ]);
  const stateContent = cameraContent.states[state];
  const stateText =
    state === "memuat-model"
      ? camera.modelProgress !== null
        ? stateContent.text.replace("{percent}", String(camera.modelProgress))
        : cameraContent.modelLoader.loadingLabel
      : stateContent.text;

  useEffect(() => {
    const handleFullscreenChange = (): void => {
      if (!document.fullscreenElement) setFullscreen(false);
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  useEffect(() => {
    if (!fullscreen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [fullscreen]);

  useEffect(() => {
    return () => {
      if (document.fullscreenElement) {
        void document.exitFullscreen().catch(() => {});
      }
    };
  }, []);

  const copied = copiedFor === text && text.length > 0;
  const copyFailed = failedFor === text && text.length > 0;

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const enterFullscreen = useCallback(async (): Promise<void> => {
    setFullscreen(true);
    const element = workspaceRef.current;
    try {
      if (
        element &&
        typeof element.requestFullscreen === "function" &&
        document.fullscreenElement !== element
      ) {
        await element.requestFullscreen();
      }
    } catch {
      // Fallback CSS overlay tetap aktif bila Fullscreen API ditolak.
    }
  }, []);

  const exitFullscreen = useCallback(async (): Promise<void> => {
    setFullscreen(false);
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      // Keluar dari overlay CSS tetap berhasil meski Fullscreen API gagal.
    }
  }, []);

  const toggleFullscreen = useCallback((): void => {
    if (fullscreen) {
      void exitFullscreen();
    } else {
      void enterFullscreen();
    }
  }, [enterFullscreen, exitFullscreen, fullscreen]);

  const handleStartRequest = useCallback((): void => {
    if (!window.isSecureContext) {
      camera.markInsecure();
      return;
    }
    setPermissionOpen(true);
  }, [camera]);

  const handleAllowCamera = useCallback((): void => {
    setPermissionOpen(false);
    void camera.startCamera();
  }, [camera]);

  const copyText = useCallback(async (): Promise<void> => {
    const value = text;
    if (value.length === 0) return;
    try {
      if (typeof navigator === "undefined" || !navigator.clipboard?.writeText) {
        throw new Error("Clipboard tidak tersedia.");
      }
      await navigator.clipboard.writeText(value);
      setFailedFor(null);
      setCopiedFor(value);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedFor(null);
        copyTimerRef.current = null;
      }, 2000);
    } catch {
      setCopiedFor(null);
      setFailedFor(value);
    }
  }, [text]);

  const handleRead = useCallback((): void => {
    speak(text);
  }, [speak, text]);

  const handleShowTips = useCallback((): void => {
    setShowTips(true);
    window.requestAnimationFrame(() => {
      const tips = document.getElementById("translator-tips");
      if (tips && typeof tips.scrollIntoView === "function") {
        tips.scrollIntoView({ block: "nearest" });
      }
    });
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent): void => {
      const target = event.target instanceof HTMLElement ? event.target : null;
      const shortcut = resolveTranslatorShortcut(event.key, {
        cameraActive: Boolean(camera.stream),
        fullscreen,
        targetKind: classifyShortcutTarget(
          target
            ? {
                tagName: target.tagName,
                isContentEditable: target.isContentEditable,
                role: target.getAttribute("role"),
              }
            : null,
        ),
        modifier: event.ctrlKey || event.metaKey || event.altKey,
        repeat: event.repeat,
      });

      if (!shortcut) return;

      switch (shortcut) {
        case "space":
          event.preventDefault();
          appendSpace();
          break;
        case "backspace":
          event.preventDefault();
          removeLastCharacter();
          break;
        case "copy":
          event.preventDefault();
          void copyText();
          break;
        case "escape":
          event.preventDefault();
          camera.stopCamera();
          break;
        case "exit-fullscreen":
          event.preventDefault();
          void exitFullscreen();
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [appendSpace, camera, copyText, exitFullscreen, fullscreen, removeLastCharacter]);

  const page = translatorContent.page;

  return (
    <section
      ref={workspaceRef}
      aria-labelledby="translator-title"
      className={cn(
        "relative w-full",
        fullscreen
          ? "fixed inset-0 z-[60] overflow-y-auto bg-bg px-gutter py-4 md:px-8 md:py-6"
          : "mx-auto max-w-7xl px-gutter pt-28 pb-14 md:px-8 md:pt-36 md:pb-20",
      )}
    >
      <Reveal
        as="header"
        variant="slide-right"
        className={cn(
          "relative grid gap-5 border-b border-border md:grid-cols-[1fr_auto] md:items-end",
          fullscreen ? "sr-only" : "mb-8 pb-8",
        )}
      >
        <div className="max-w-3xl">
          <p className="mb-3 flex items-center gap-3 font-mono text-label font-medium text-signal-text">
            <span aria-hidden="true" className="h-px w-8 bg-signal" />
            {page.eyebrow}
          </p>
          <h1 id="translator-title" className="font-display text-h2 text-balance text-fg">
            {page.title}
          </h1>
          <p className="mt-4 max-w-2xl text-base text-fg-muted">{page.note}</p>
        </div>
        <div className="flex max-w-sm items-start gap-2.5 rounded-control border border-success/40 bg-success/10 px-4 py-3 text-sm text-fg-muted md:mb-1">
          <LockKeyhole aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-success" />
          <span>{page.privacy}</span>
        </div>
      </Reveal>

      {!fullscreen ? (
        <div className="mb-6">
          <ModelStatusNotice model={model} onRetry={retryModel} />
        </div>
      ) : null}

      <div
        className={cn(
          "grid gap-6",
          fullscreen ? "grid-cols-1" : "lg:grid-cols-12 lg:items-stretch lg:gap-6",
        )}
      >
        <div className={cn("min-w-0", !fullscreen && "lg:col-span-7")}>
          <TranslatorStage
            videoRef={camera.videoRef}
            stream={camera.stream}
            mirror={camera.mirror}
            state={state}
            stateTitle={stateContent.title}
            stateText={stateText}
            loadingModel={camera.loadingModel}
            modelProgress={camera.modelProgress}
            handSource={{ subscribe, getHands }}
            handCount={handCount}
            prediction={prediction}
            fullscreen={fullscreen}
            onStartRequest={handleStartRequest}
            onStopCamera={camera.stopCamera}
            onReload={() => window.location.reload()}
            onShowTips={handleShowTips}
            onToggleFullscreen={toggleFullscreen}
          />
        </div>

        <aside className={cn("flex min-w-0 flex-col gap-5", !fullscreen && "lg:col-span-5")}>
          <ResultPanel
            text={text}
            announcement={announcement}
            copied={copied}
            copyFailed={copyFailed}
            predictionFailed={predictionFailed}
            speechAvailability={speechAvailability}
            onSpace={appendSpace}
            onBackspace={removeLastCharacter}
            onClear={clearText}
            onCopy={() => void copyText()}
            onRead={handleRead}
          />
        </aside>
      </div>

      {!fullscreen ? (
        <div className="mt-6">
          <TranslatorSettings
            sensitivity={settings.sensitivity}
            onSensitivityChange={handleSensitivityChange}
            devices={camera.devices}
            selectedDeviceId={camera.selectedDeviceId}
            onSelectDevice={handleSelectDevice}
            mirror={camera.mirror}
            onMirrorChange={handleMirrorChange}
            showTips={showTips}
            onToggleTips={() => setShowTips((current) => !current)}
            showShortcuts={showShortcuts}
            onToggleShortcuts={() => setShowShortcuts((current) => !current)}
          />
        </div>
      ) : null}

      <CameraPermissionDialog
        open={permissionOpen}
        onOpenChange={setPermissionOpen}
        onAllow={handleAllowCamera}
      />
    </section>
  );
}
