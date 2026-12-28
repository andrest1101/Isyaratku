import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it } from "vitest";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Toast, ToastDescription, ToastProvider, ToastTitle } from "@/components/ui/toast";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

describe("Dialog", () => {
  it("opens with a title, locks focus into the dialog, and closes on Escape", async () => {
    render(
      <Dialog>
        <DialogTrigger asChild>
          <button type="button">Buka dialog</button>
        </DialogTrigger>
        <DialogContent>
          <DialogTitle>Izinkan kamera?</DialogTitle>
          <DialogDescription>Videomu tetap di perangkatmu.</DialogDescription>
        </DialogContent>
      </Dialog>,
    );

    const trigger = screen.getByRole("button", { name: "Buka dialog" });
    fireEvent.click(trigger);

    const dialog = await screen.findByRole("dialog");
    expect(dialog).toHaveAccessibleName("Izinkan kamera?");
    expect(screen.getByText("Videomu tetap di perangkatmu.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Tutup" })).toHaveFocus();

    fireEvent.keyDown(dialog, { key: "Escape" });

    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
    expect(trigger).toHaveFocus();
  });
});

describe("Sheet", () => {
  it("renders a modal dialog with a title and description", async () => {
    render(
      <Sheet>
        <SheetTrigger asChild>
          <button type="button">Buka menu</button>
        </SheetTrigger>
        <SheetContent side="right">
          <SheetTitle>Menu</SheetTitle>
          <SheetDescription>Navigasi singkat.</SheetDescription>
        </SheetContent>
      </Sheet>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Buka menu" }));

    const dialog = await screen.findByRole("dialog");
    expect(dialog).toHaveAccessibleName("Menu");
    expect(dialog).toHaveAccessibleDescription("Navigasi singkat.");
  });
});

describe("Tabs", () => {
  it("shows the default tab and switches on trigger activation", async () => {
    render(
      <Tabs defaultValue="satu">
        <TabsList aria-label="Langkah">
          <TabsTrigger value="satu">Satu</TabsTrigger>
          <TabsTrigger value="dua">Dua</TabsTrigger>
        </TabsList>
        <TabsContent value="satu">Isi pertama</TabsContent>
        <TabsContent value="dua">Isi kedua</TabsContent>
      </Tabs>,
    );

    expect(screen.getByRole("tab", { name: "Satu" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText("Isi pertama")).toBeInTheDocument();

    fireEvent.mouseDown(screen.getByRole("tab", { name: "Dua" }));

    await waitFor(() => {
      expect(screen.getByRole("tab", { name: "Dua" })).toHaveAttribute("aria-selected", "true");
    });
    expect(screen.getByText("Isi kedua")).toBeInTheDocument();
  });
});

describe("Accordion", () => {
  it("toggles content and exposes the expanded state", async () => {
    render(
      <Accordion type="single" collapsible>
        <AccordionItem value="satu">
          <AccordionTrigger>Apakah ada akun?</AccordionTrigger>
          <AccordionContent>Tidak perlu akun.</AccordionContent>
        </AccordionItem>
      </Accordion>,
    );

    const trigger = screen.getByRole("button", { name: "Apakah ada akun?" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByText("Tidak perlu akun.")).not.toBeInTheDocument();

    fireEvent.click(trigger);

    await waitFor(() => {
      expect(trigger).toHaveAttribute("aria-expanded", "true");
    });
    expect(screen.getByText("Tidak perlu akun.")).toBeInTheDocument();
  });
});

describe("Tooltip", () => {
  it("shows its content on keyboard focus and hides it on blur", async () => {
    render(
      <TooltipProvider delayDuration={0}>
        <Tooltip>
          <TooltipTrigger asChild>
            <button type="button">Arahkan kursor</button>
          </TooltipTrigger>
          <TooltipContent>Videomu tetap di perangkatmu.</TooltipContent>
        </Tooltip>
      </TooltipProvider>,
    );

    const trigger = screen.getByRole("button", { name: "Arahkan kursor" });
    fireEvent.focus(trigger);

    const tooltip = await screen.findByRole("tooltip");
    expect(tooltip).toHaveTextContent("Videomu tetap di perangkatmu.");

    fireEvent.blur(trigger);

    await waitFor(() => {
      expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
    });
  });
});

function ToastHarness() {
  const [open, setOpen] = useState(false);

  return (
    <ToastProvider duration={60000}>
      <button type="button" onClick={() => setOpen(true)}>
        Tampilkan toast
      </button>
      <Toast open={open} onOpenChange={setOpen} tone="success">
        <ToastTitle>Tersalin</ToastTitle>
        <ToastDescription>Teks sudah disalin.</ToastDescription>
      </Toast>
    </ToastProvider>
  );
}

describe("Toast", () => {
  it("announces the toast and closes from the close button", async () => {
    render(<ToastHarness />);

    expect(screen.queryByText("Tersalin")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Tampilkan toast" }));
    expect(await screen.findByText("Tersalin")).toBeInTheDocument();
    expect(screen.getByText("Teks sudah disalin.")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Tutup" }));

    await waitFor(() => {
      expect(screen.queryByText("Tersalin")).not.toBeInTheDocument();
    });
  });
});
