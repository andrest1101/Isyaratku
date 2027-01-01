"use client";

import { Database, Eye, Monitor, SlidersHorizontal, Trash2 } from "lucide-react";
import { useTheme } from "next-themes";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

import { Reveal } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { settingsContent } from "@/content/id/settings";
import { clearAllLocalData } from "@/features/settings/data/clear-all-data";
import {
  useSettingsStore,
  type SettingsSensitivity,
  type TextSize,
} from "@/features/settings/data/settings-store";
import { useSettingsHydrated } from "@/features/settings/hooks/use-settings-hydrated";
import { formatCopy } from "@/lib/format";
import { applyThemeChange, type ThemeOrigin } from "@/lib/theme/theme-transition";

import { ClearDataDialog } from "./clear-data-dialog";
import { SettingsChoiceGroup, type ChoiceOption } from "./settings-choice-group";
import { SettingsToggle } from "./settings-toggle";
import { ThemeChoiceGroup, type ThemeChoice } from "./theme-choice-group";

const COPY = settingsContent;

function subscribeNoop(): () => void {
  return () => undefined;
}

function useMounted(): boolean {
  return useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );
}

const THEME_OPTIONS: readonly { value: ThemeChoice; label: string }[] = [
  { value: "light", label: COPY.theme.light },
  { value: "dark", label: COPY.theme.dark },
  { value: "system", label: COPY.theme.system },
];

const TEXT_SIZE_OPTIONS: readonly ChoiceOption<TextSize>[] = [
  { value: "normal", label: COPY.textSize.options.normal },
  { value: "besar", label: COPY.textSize.options.besar },
  { value: "sangat-besar", label: COPY.textSize.options["sangat-besar"] },
];

const SENSITIVITY_OPTIONS: readonly ChoiceOption<SettingsSensitivity>[] = [
  { value: "rendah", label: COPY.sensitivity.options.rendah },
  { value: "sedang", label: COPY.sensitivity.options.sedang },
  { value: "tinggi", label: COPY.sensitivity.options.tinggi },
];

interface CameraDevice {
  deviceId: string;
  label: string;
}

export function SettingsPanel() {
  const mounted = useMounted();
  const hydrated = useSettingsHydrated();
  const settings = useSettingsStore((state) => state.settings);
  const update = useSettingsStore((state) => state.update);
  const { theme, setTheme } = useTheme();

  const [devices, setDevices] = useState<CameraDevice[]>([]);
  const [devicesChecked, setDevicesChecked] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const themeOriginRef = useRef<ThemeOrigin | undefined>(undefined);

  const currentTheme: ThemeChoice =
    mounted && (theme === "light" || theme === "dark") ? theme : "system";

  useEffect(() => {
    let cancelled = false;
    const mediaDevices = typeof navigator !== "undefined" ? navigator.mediaDevices : undefined;

    const refresh = (): void => {
      if (!mediaDevices?.enumerateDevices) {
        setDevicesChecked(true);
        return;
      }
      void mediaDevices
        .enumerateDevices()
        .then((list) => {
          if (cancelled) return;
          const inputs = list.filter((device) => device.kind === "videoinput");
          setDevices(
            inputs.map((device, index) => ({
              deviceId: device.deviceId,
              label:
                device.label.trim().length > 0
                  ? device.label
                  : formatCopy(COPY.camera.fallback, { number: index + 1 }),
            })),
          );
          setDevicesChecked(true);
        })
        .catch(() => {
          if (!cancelled) setDevicesChecked(true);
        });
    };

    void Promise.resolve().then(refresh);
    mediaDevices?.addEventListener?.("devicechange", refresh);
    return () => {
      cancelled = true;
      mediaDevices?.removeEventListener?.("devicechange", refresh);
    };
  }, []);

  const handleDeleteAll = useCallback((): void => {
    clearAllLocalData();
    setTheme("system");
    setDialogOpen(false);
    setStatus(COPY.data.deletedStatus);
  }, [setTheme]);

  const handleChange = (patch: Parameters<typeof update>[0]): void => {
    update(patch);
    setStatus(COPY.page.savedStatus);
  };

  return (
    <Container className="pt-28 pb-20 md:pt-32">
      <Reveal as="header" variant="slide-right" className="max-w-3xl">
        <p className="font-mono text-label font-medium tracking-[0.14em] text-fg-muted uppercase">
          {COPY.page.eyebrow}
        </p>
        <h1 className="mt-3 font-display text-4xl font-extrabold tracking-tight text-fg md:text-6xl">
          {COPY.page.title}
        </h1>
        <p className="mt-4 max-w-xl text-lg leading-relaxed text-fg-muted">{COPY.page.subtitle}</p>
      </Reveal>

      <p role="status" aria-live="polite" className="mt-4 min-h-6 text-sm text-success">
        {status}
      </p>

      {!hydrated ? (
        <p className="mt-6 text-fg-muted" role="status">
          {COPY.page.loading}
        </p>
      ) : (
        <div className="mt-2 grid gap-6 lg:grid-cols-12 lg:items-start">
          <Reveal className="rounded-panel border border-border bg-surface p-5 shadow-card transition-[border-color,box-shadow] duration-300 hover:border-border-strong hover:shadow-lift md:p-6 lg:col-span-5">
            <h2
              id="settings-appearance"
              className="flex items-center gap-2 font-display text-2xl font-bold text-fg"
            >
              <Monitor aria-hidden="true" className="size-5 text-signal-text" />
              {COPY.sections.appearanceTitle}
            </h2>

            <div className="mt-5 grid gap-6">
              <div
                onPointerDownCapture={(event) => {
                  themeOriginRef.current = { x: event.clientX, y: event.clientY };
                }}
              >
                <ThemeChoiceGroup
                  legend={COPY.theme.label}
                  help={COPY.theme.hint}
                  name="settings-theme"
                  value={currentTheme}
                  options={THEME_OPTIONS}
                  disabled={!mounted}
                  onChange={(value) => {
                    applyThemeChange(setTheme, value, themeOriginRef.current);
                    themeOriginRef.current = undefined;
                    setStatus(COPY.page.savedStatus);
                  }}
                />
              </div>

              <div className="border-t border-border pt-5">
                <SettingsToggle
                  id="settings-reduce-motion"
                  label={COPY.reduceMotion.label}
                  help={COPY.reduceMotion.help}
                  checked={settings.reduceMotion}
                  onChange={(checked) => handleChange({ reduceMotion: checked })}
                />
              </div>

              <div className="border-t border-border pt-5">
                <SettingsToggle
                  id="settings-sound"
                  label={COPY.sound.label}
                  help={COPY.sound.help}
                  checked={settings.sound}
                  onChange={(checked) => handleChange({ sound: checked })}
                />
              </div>

              <div className="border-t border-border pt-5">
                <SettingsChoiceGroup
                  legend={COPY.textSize.label}
                  name="settings-text-size"
                  value={settings.textSize}
                  options={TEXT_SIZE_OPTIONS}
                  onChange={(value) => handleChange({ textSize: value })}
                />
              </div>
            </div>
          </Reveal>

          <Reveal
            delay={0.06}
            className="rounded-panel border border-border bg-surface p-5 shadow-card transition-[border-color,box-shadow] duration-300 hover:border-border-strong hover:shadow-lift md:p-6 lg:col-span-7"
          >
            <h2
              id="settings-translator"
              className="flex items-center gap-2 font-display text-2xl font-bold text-fg"
            >
              <SlidersHorizontal aria-hidden="true" className="size-5 text-signal-text" />
              {COPY.sections.translatorTitle}
            </h2>

            <div className="mt-5 grid gap-6">
              <SettingsChoiceGroup
                legend={COPY.sensitivity.label}
                help={COPY.sensitivity.help}
                name="settings-sensitivity"
                value={settings.sensitivity}
                options={SENSITIVITY_OPTIONS}
                onChange={(value) => handleChange({ sensitivity: value })}
              />

              <div className="grid gap-2 border-t border-border pt-5">
                <label htmlFor="settings-camera" className="text-base font-medium text-fg">
                  {COPY.camera.label}
                </label>
                <select
                  id="settings-camera"
                  value={settings.cameraDeviceId}
                  onChange={(event) => handleChange({ cameraDeviceId: event.target.value })}
                  className="min-h-12 w-full rounded-control border-2 border-border-strong bg-surface-2 px-3 text-base text-fg transition-[border-color,box-shadow] duration-200 hover:border-fg-muted focus-visible:border-signal focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-signal md:max-w-md"
                >
                  <option value="">{COPY.camera.defaultDevice}</option>
                  {devices.map((device) => (
                    <option key={device.deviceId} value={device.deviceId}>
                      {device.label}
                    </option>
                  ))}
                </select>
                {devicesChecked && devices.length === 0 ? (
                  <p className="text-sm leading-relaxed text-fg-muted">{COPY.camera.unavailable}</p>
                ) : null}
              </div>

              <div className="border-t border-border pt-5">
                <SettingsToggle
                  id="settings-mirror"
                  label={COPY.mirror.label}
                  help={COPY.mirror.help}
                  checked={settings.mirror}
                  onChange={(checked) => handleChange({ mirror: checked })}
                />
              </div>

              <div className="border-t border-border pt-5">
                <SettingsToggle
                  id="settings-auto-space"
                  label={COPY.autoSpace.label}
                  help={COPY.autoSpace.help}
                  checked={settings.autoSpace}
                  onChange={(checked) => handleChange({ autoSpace: checked })}
                />
              </div>
            </div>
          </Reveal>

          <Reveal
            delay={0.1}
            className="rounded-panel border-2 border-danger/50 bg-surface p-5 shadow-card md:p-6 lg:col-span-12"
          >
            <h2
              id="settings-data"
              className="flex items-center gap-2 font-display text-2xl font-bold text-fg"
            >
              <Database aria-hidden="true" className="size-5 text-danger" />
              {COPY.sections.dataTitle}
            </h2>
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-fg-muted">
              {COPY.data.description}
            </p>
            <Button
              variant="secondary"
              magnetic={false}
              className="mt-5"
              onClick={() => setDialogOpen(true)}
            >
              <Trash2 aria-hidden="true" className="size-4" />
              {COPY.data.deleteLabel}
            </Button>
          </Reveal>

          <p className="flex items-start gap-2 text-sm text-fg-muted lg:col-span-12">
            <Eye aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-success" />
            <span>{COPY.page.privacyNote}</span>
          </p>
        </div>
      )}

      <ClearDataDialog open={dialogOpen} onOpenChange={setDialogOpen} onConfirm={handleDeleteAll} />
    </Container>
  );
}
