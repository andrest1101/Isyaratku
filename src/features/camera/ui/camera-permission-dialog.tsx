"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cameraContent } from "@/content/id/camera";

export interface CameraPermissionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAllow: () => void;
}

export function CameraPermissionDialog({
  open,
  onOpenChange,
  onAllow,
}: CameraPermissionDialogProps) {
  const permission = cameraContent.permission;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{permission.title}</DialogTitle>
          <DialogDescription>{permission.text}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="secondary" onClick={() => onOpenChange(false)}>
            {permission.laterLabel}
          </Button>
          <Button onClick={onAllow}>{permission.allowLabel}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
