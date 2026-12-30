"use client";

import { Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { settingsContent } from "@/content/id/settings";

const COPY = settingsContent.data;

export interface ClearDataDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
}

export function ClearDataDialog({ open, onOpenChange, onConfirm }: ClearDataDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{COPY.deleteLabel}</DialogTitle>
          <DialogDescription>{COPY.confirmText}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="secondary" magnetic={false} onClick={() => onOpenChange(false)}>
            {COPY.cancel}
          </Button>
          <Button variant="primary" magnetic={false} onClick={onConfirm}>
            <Trash2 aria-hidden="true" className="size-4" />
            {COPY.confirmDelete}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
