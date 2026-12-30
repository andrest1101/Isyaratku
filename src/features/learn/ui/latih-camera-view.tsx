"use client";

import { motion } from "motion/react";
import type { RefObject } from "react";

import { cameraContent } from "@/content/id/camera";
import { CameraFrame } from "@/features/camera/ui/camera-frame";
import { LandmarkCanvas } from "@/features/camera/ui/landmark-canvas";
import type { HandsSource } from "@/features/camera/hooks/use-hand-tracking";

export interface LatihCameraViewProps {
  videoRef: RefObject<HTMLVideoElement | null>;
  mirror: boolean;
  cameraAriaLabel: string;
  handCount: number;
  shake: boolean;
  source: HandsSource;
}

export function LatihCameraView({
  videoRef,
  mirror,
  cameraAriaLabel,
  handCount,
  shake,
  source,
}: LatihCameraViewProps) {
  return (
    <motion.div
      animate={shake ? { x: [0, -7, 7, -5, 5, 0] } : { x: 0 }}
      transition={{ duration: 0.36 }}
    >
      <CameraFrame handDetected={handCount > 0}>
        <div className="relative aspect-[4/3] overflow-hidden bg-ink-deep">
          <video
            ref={videoRef}
            aria-label={cameraAriaLabel}
            autoPlay
            muted
            playsInline
            className={`absolute inset-0 size-full object-cover ${mirror ? "-scale-x-100" : ""}`}
          />
          <div className={`absolute inset-0 ${mirror ? "-scale-x-100" : ""}`}>
            <LandmarkCanvas source={source} ariaLabel={cameraContent.canvasAriaLabel} />
          </div>
        </div>
      </CameraFrame>
    </motion.div>
  );
}
