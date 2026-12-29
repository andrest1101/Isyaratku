"use client";

import { Keyboard, Lightbulb, SlidersHorizontal } from "lucide-react";

import { Chip } from "@/components/ui/chip";
import { cameraContent } from "@/content/id/camera";
import { translatorContent } from "@/content/id/translator";
import type { Sensitivity } from "@/features/translator/domain/commit-engine";

const SENSITIVITIES: readonly Sensitivity[] = ["rendah", "sedang", "tinggi"];

export interface TranslatorSettingsProps {
  sensitivity: Sensitivity;
  onSensitivityChange: (sensitivity: Sensitivity) => void;
  devices: MediaDeviceInfo[];
  selectedDeviceId: string;
  onSelectDevice: (deviceId: string) => void;
  mirror: boolean;
  onMirrorChange: (mirror: boolean) => void;
  showTips: boolean;
  onToggleTips: () => void;
  showShortcuts: boolean;
  onToggleShortcuts: () => void;
}

export function TranslatorSettings({
  sensitivity,
  onSensitivityChange,
  devices,
  selectedDeviceId,
  onSelectDevice,
  mirror,
  onMirrorChange,
  showTips,
  onToggleTips,
  showShortcuts,
  onToggleShortcuts,
}: TranslatorSettingsProps) {
  const copy = translatorContent;
  const settings = copy.settings;
  const cameraPage = cameraContent.page;
  const videoInputs = devices.filter((device) => device.kind === "videoinput");

  return (
    <section
      aria-labelledby="translator-settings-title"
      className="rounded-panel border border-border bg-surface p-5 md:p-6"
    >
      <h2
        id="translator-settings-title"
        className="flex items-center gap-2 font-display text-xl font-bold text-fg"
      >
        <SlidersHorizontal aria-hidden="true" className="size-5 text-signal-text" />
        {settings.title}
      </h2>

      <fieldset className="mt-5 grid gap-3 border-0 p-0">
        <legend className="text-sm font-semibold text-fg">{settings.sensitivityLabel}</legend>
        <div className="flex flex-wrap gap-2">
          {SENSITIVITIES.map((value) => (
            <Chip
              key={value}
              selected={sensitivity === value}
              onClick={() => onSensitivityChange(value)}
            >
              {settings.sensitivity[value]}
            </Chip>
          ))}
        </div>
        <p className="text-sm leading-relaxed text-fg-muted">{settings.sensitivityHelp}</p>
      </fieldset>

      <div className="mt-6 grid gap-3 border-t border-border pt-5 sm:grid-cols-2 lg:grid-cols-1">
        <label
          className="grid gap-2 text-sm font-medium text-fg"
          htmlFor="translator-camera-device"
        >
          {cameraPage.deviceLabel}
          <select
            id="translator-camera-device"
            value={selectedDeviceId}
            onChange={(event) => onSelectDevice(event.currentTarget.value)}
            className="min-h-12 w-full rounded-control border border-border bg-surface px-3 text-fg outline-none focus-visible:ring-2 focus-visible:ring-signal"
          >
            <option value="">{cameraPage.defaultDevice}</option>
            {videoInputs.map((device, index) => (
              <option key={device.deviceId} value={device.deviceId}>
                {device.label || cameraPage.deviceFallback.replace("{number}", String(index + 1))}
              </option>
            ))}
          </select>
        </label>
        <label className="flex min-h-12 items-center gap-3 self-end rounded-control border border-border bg-surface-2 px-3 text-sm font-medium text-fg">
          <input
            type="checkbox"
            checked={mirror}
            onChange={(event) => onMirrorChange(event.currentTarget.checked)}
            className="size-5 accent-signal"
          />
          {cameraContent.actions.mirror}
        </label>
      </div>

      <div className="mt-6 grid gap-4 border-t border-border pt-5">
        <div>
          <button
            type="button"
            aria-expanded={showTips}
            aria-controls="translator-tips"
            onClick={onToggleTips}
            className="flex min-h-12 w-full items-center justify-between gap-4 text-left font-semibold text-fg"
          >
            <span className="flex items-center gap-3">
              <Lightbulb aria-hidden="true" className="size-5 text-signal-text" />
              {settings.tipsTitle}
            </span>
            <span className="text-sm text-link">
              {showTips ? settings.hideTips : settings.showTips}
            </span>
          </button>
          {showTips ? (
            <ul
              id="translator-tips"
              className="mt-3 grid gap-3 border-l-2 border-signal pl-4 text-sm text-fg-muted"
            >
              {cameraContent.lowLightTips.map((tip) => (
                <li key={tip}>{tip}</li>
              ))}
            </ul>
          ) : null}
        </div>

        <div>
          <button
            type="button"
            aria-expanded={showShortcuts}
            aria-controls="translator-shortcuts"
            onClick={onToggleShortcuts}
            className="flex min-h-12 w-full items-center justify-between gap-4 text-left font-semibold text-fg"
          >
            <span className="flex items-center gap-3">
              <Keyboard aria-hidden="true" className="size-5 text-signal-text" />
              {copy.shortcuts.title}
            </span>
            <span className="text-sm text-link">
              {showShortcuts ? copy.shortcuts.hide : copy.shortcuts.show}
            </span>
          </button>
          {showShortcuts ? (
            <ul
              id="translator-shortcuts"
              className="mt-3 grid gap-3 border-l-2 border-signal pl-4 text-sm text-fg-muted"
            >
              {copy.shortcuts.items.map((item) => (
                <li key={item.description} className="flex flex-wrap items-center gap-2">
                  {item.keys.map((key) => (
                    <kbd
                      key={key}
                      className="rounded-control border border-border bg-surface-2 px-2 py-0.5 font-mono text-xs text-fg"
                    >
                      {key}
                    </kbd>
                  ))}
                  <span>{item.description}</span>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
    </section>
  );
}
