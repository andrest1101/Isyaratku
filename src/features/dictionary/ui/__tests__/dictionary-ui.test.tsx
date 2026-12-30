import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { dictionaryContent } from "@/content/id/dictionary";
import { lettersContent } from "@/content/id/letters";
import { useLearnStore } from "@/features/learn/data/learn-store";
import { DictionaryDetail } from "@/features/dictionary/ui/dictionary-detail";
import { DictionaryExplorer } from "@/features/dictionary/ui/dictionary-explorer";

const letterA = lettersContent[0]!;
const letterJ = lettersContent.find((entry) => entry.slug === "j")!;

function detailLinks() {
  return screen.queryAllByRole("link", { name: /^Lihat detail huruf / });
}

describe("dictionary UI", () => {
  beforeEach(() => {
    window.localStorage.clear();
    useLearnStore.getState().resetProgress();
  });

  it("lists all 26 letters, searches, clears, and filters by learned state", async () => {
    useLearnStore.getState().setLetterLearned("a", true);
    render(<DictionaryExplorer letters={lettersContent} />);

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      dictionaryContent.page.title,
    );
    await waitFor(() => {
      expect(detailLinks()).toHaveLength(26);
    });
    expect(screen.getByText("26 huruf")).toBeInTheDocument();
    expect(screen.getByText("1 dari 26 huruf sudah dipelajari")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(dictionaryContent.search.label), {
      target: { value: "j" },
    });
    expect(screen.getByText("1 huruf")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Lihat detail huruf J" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: dictionaryContent.search.clear }));
    expect(screen.getByText("26 huruf")).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: dictionaryContent.filters.learned, pressed: false }),
    );
    expect(screen.getByText("1 huruf")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Lihat detail huruf A" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: dictionaryContent.filters.notLearned }));
    expect(screen.getByText("25 huruf")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Lihat detail huruf A" })).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(dictionaryContent.search.label), {
      target: { value: "tidak-ada" },
    });
    expect(screen.getByText(dictionaryContent.empty)).toBeInTheDocument();
  });

  it("shows detail, toggles learned state, and links related letters", async () => {
    render(<DictionaryDetail letter={letterA} similar={[letterJ]} />);

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("A");
    expect(screen.getByText(letterA.description)).toBeInTheDocument();
    expect(screen.getByText("2 tangan")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: dictionaryContent.detail.practice })).toHaveAttribute(
      "href",
      "/learn/a",
    );
    expect(screen.getByRole("link", { name: /J/ })).toHaveAttribute("href", "/dictionary/j");

    const toggle = screen.getByRole("button", {
      name: dictionaryContent.detail.markLearned,
    });
    await waitFor(() => {
      expect(toggle).toBeEnabled();
    });
    fireEvent.click(toggle);

    expect(useLearnStore.getState().progress.learnedLetters).toEqual(["a"]);
    expect(
      screen.getByRole("button", { name: dictionaryContent.detail.markUnlearned }),
    ).toBeInTheDocument();
    expect(screen.getByText(dictionaryContent.card.learnedBadge)).toBeInTheDocument();
  });

  it("shows the dynamic note for motion letters and honest copy when no similar letters exist", () => {
    render(<DictionaryDetail letter={letterJ} similar={[]} />);

    expect(screen.getByText(dictionaryContent.detail.dynamicNote)).toBeInTheDocument();
    expect(screen.getByText(dictionaryContent.card.dynamicBadge)).toBeInTheDocument();
    expect(screen.getByText(dictionaryContent.detail.noSimilar)).toBeInTheDocument();
  });

  it("renders the fallback when a letter asset is not ready", () => {
    render(
      <DictionaryDetail letter={{ ...letterA, status: "needs_owner_content" }} similar={[]} />,
    );

    expect(screen.getAllByText(dictionaryContent.detail.missingAsset).length).toBeGreaterThan(0);
  });
});
