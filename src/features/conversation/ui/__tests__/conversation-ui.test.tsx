import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { conversationConfig } from "@/config/conversation.config";
import { conversationContent } from "@/content/id/conversation";
import { ConversationRoom } from "@/features/conversation/ui/conversation-room";
import { formatCopy } from "@/lib/format";

const COPY = conversationContent;

describe("conversation UI", () => {
  it("renders both sides, honest model state, and an in-memory transcript", () => {
    render(<ConversationRoom />);

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(COPY.page.title);
    expect(screen.getByRole("heading", { name: COPY.deaf.title })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: COPY.hearing.title })).toBeInTheDocument();
    expect(screen.getByText(COPY.deaf.modelTitle)).toBeInTheDocument();
    expect(screen.getByText(COPY.note)).toBeInTheDocument();
    expect(screen.getByText(COPY.deaf.transcriptEmpty)).toBeInTheDocument();
    expect(screen.getByText(COPY.hearing.transcriptEmpty)).toBeInTheDocument();
    expect(screen.getByText(COPY.ttsUnsupported)).toBeInTheDocument();

    const clearButton = screen.getByRole("button", { name: COPY.actions.clear });
    expect(clearButton).toBeDisabled();

    fireEvent.click(screen.getByRole("button", { name: COPY.actions.send }));
    expect(screen.getByRole("alert")).toHaveTextContent(COPY.status.emptyError);

    const input = screen.getByLabelText(COPY.hearing.inputLabel);
    fireEvent.change(input, { target: { value: "  Halo, apa kabar?  " } });
    fireEvent.click(screen.getByRole("button", { name: COPY.actions.send }));

    expect(screen.getAllByText("Halo, apa kabar?")).toHaveLength(2);
    expect(screen.getByText(COPY.status.sent)).toBeInTheDocument();
    expect(clearButton).toBeEnabled();
    const readButton = screen.getByRole("button", {
      name: formatCopy(COPY.actions.readAria, { text: "Halo, apa kabar?" }),
    });
    expect(readButton).toBeDisabled();

    fireEvent.click(clearButton);
    expect(screen.getByText(COPY.status.cleared)).toBeInTheDocument();
    expect(screen.queryByText("Halo, apa kabar?")).not.toBeInTheDocument();
    expect(screen.getByText(COPY.deaf.transcriptEmpty)).toBeInTheDocument();
  });

  it("rejects messages longer than the configured limit", () => {
    render(<ConversationRoom />);
    const input = screen.getByLabelText(COPY.hearing.inputLabel);
    fireEvent.change(input, {
      target: { value: "a".repeat(conversationConfig.maxMessageLength + 1) },
    });
    fireEvent.click(screen.getByRole("button", { name: COPY.actions.send }));

    expect(screen.getByRole("alert")).toHaveTextContent(
      formatCopy(COPY.status.tooLongError, { max: conversationConfig.maxMessageLength }),
    );
    expect(screen.getByText(COPY.deaf.transcriptEmpty)).toBeInTheDocument();
  });
});
