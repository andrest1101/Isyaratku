import { z } from "zod";

const statusSchema = z.object({
  title: z.string().trim().min(1),
  text: z.string().trim().min(1),
  action: z.string().trim().min(1).optional(),
});

const cameraStateMapSchema = z.object({
  "izin-belum": statusSchema,
  "memuat-model": statusSchema,
  siap: statusSchema,
  "tidak-ada-tangan": statusSchema,
  "cahaya-kurang": statusSchema,
  ditolak: statusSchema,
  "tidak-ada-kamera": statusSchema,
  "dipakai-lain": statusSchema,
  "tidak-aman": statusSchema,
  error: statusSchema,
});

const cameraContentSchema = z.object({
  states: cameraStateMapSchema,
  permission: z.object({
    title: z.string().trim().min(1),
    text: z.string().trim().min(1),
    allowLabel: z.string().trim().min(1),
    laterLabel: z.string().trim().min(1),
  }),
  modelLoader: z.object({
    loadingLabel: z.string().trim().min(1),
    percentText: z.string().trim().min(1),
    failedLabel: z.string().trim().min(1),
  }),
  actions: z.object({
    startCamera: z.string().trim().min(1),
    stopCamera: z.string().trim().min(1),
    mirror: z.string().trim().min(1),
  }),
  lowLightTips: z.array(z.string().trim().min(1)).min(1),
  canvasAriaLabel: z.string().trim().min(1),
  page: z.object({
    eyebrow: z.string().trim().min(1),
    title: z.string().trim().min(1),
    note: z.string().trim().min(1),
    privacy: z.string().trim().min(1),
    deviceLabel: z.string().trim().min(1),
    defaultDevice: z.string().trim().min(1),
    retryLabel: z.string().trim().min(1),
    tipsTitle: z.string().trim().min(1),
    hideTipsLabel: z.string().trim().min(1),
    showTipsLabel: z.string().trim().min(1),
    liveViewLabel: z.string().trim().min(1),
    liveViewTitle: z.string().trim().min(1),
    handCountLabel: z.string().trim().min(1),
    deviceFallback: z.string().trim().min(1),
  }),
});

export type CameraContent = z.infer<typeof cameraContentSchema>;

export { cameraContentSchema };
