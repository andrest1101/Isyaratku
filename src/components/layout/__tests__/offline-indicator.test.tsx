import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { OfflineIndicator } from "@/components/layout/offline-indicator";
import { commonContent } from "@/content/id/common";

function setOnline(value: boolean): void {
  Object.defineProperty(window.navigator, "onLine", {
    configurable: true,
    value,
  });
}

describe("OfflineIndicator", () => {
  afterEach(() => {
    setOnline(true);
  });

  it("stays hidden while online and announces offline mode with the honest copy", () => {
    setOnline(true);
    render(<OfflineIndicator />);
    expect(screen.queryByText(commonContent.offline)).not.toBeInTheDocument();

    act(() => {
      setOnline(false);
      window.dispatchEvent(new Event("offline"));
    });
    expect(screen.getByRole("status")).toHaveTextContent(commonContent.offline);

    act(() => {
      setOnline(true);
      window.dispatchEvent(new Event("online"));
    });
    expect(screen.queryByText(commonContent.offline)).not.toBeInTheDocument();
  });
});
