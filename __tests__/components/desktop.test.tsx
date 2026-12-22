import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Desktop from "@/components/desktop/desktop";
import { siteConfig } from "@/data/site";

function renderDesktop(width = 1024) {
  Object.defineProperty(window, "innerWidth", {
    configurable: true,
    value: width,
  });
  render(<Desktop />);
  // Advance the boot sequence one render at a time (BIOS, splash, loading).
  for (let i = 0; i < 36; i++) {
    act(() => jest.advanceTimersByTime(300));
  }
}

describe("desktop LinkedIn profile links", () => {
  const initialWidth = window.innerWidth;

  beforeEach(() => jest.useFakeTimers());
  afterEach(() => {
    Object.defineProperty(window, "innerWidth", {
      configurable: true,
      value: initialWidth,
    });
    jest.useRealTimers();
  });

  it("opens the CV from the keyboard and exposes one native LinkedIn link", async () => {
    renderDesktop();
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    const shortcut = screen.getByRole("button", { name: "CV.pdf" });
    await user.tab();
    await user.tab();
    await user.tab();
    expect(shortcut).toHaveFocus();
    await user.keyboard("{Enter}");

    expect(
      screen.getByRole("heading", { name: "Curriculum Vitae" }),
    ).toBeVisible();
    const link = screen.getByRole("link", { name: "VIEW_LINKEDIN_PROFILE" });
    expect(link).toHaveAttribute("href", siteConfig.linkedinUrl);
    expect(link).toHaveAttribute("target", "_blank");
    expect(link.querySelector("button")).toBeNull();
    expect(screen.queryByText("DOWNLOAD_FULL_CV")).not.toBeInTheDocument();

    for (let i = 0; i < 15 && document.activeElement !== link; i++) {
      await user.tab();
    }
    expect(link).toHaveFocus();
  });

  it("opens the CV on touch at mobile width", () => {
    renderDesktop(375);
    const shortcut = screen.getByRole("button", { name: "CV.pdf" });
    fireEvent.touchStart(shortcut, {
      touches: [{ clientX: 48, clientY: 260 }],
    });
    fireEvent.touchEnd(shortcut);
    expect(
      screen.getByRole("heading", { name: "Curriculum Vitae" }),
    ).toBeVisible();
    expect(
      screen.getByRole("link", { name: "VIEW_LINKEDIN_PROFILE" }),
    ).toHaveAttribute("href", siteConfig.linkedinUrl);
  });

  it("also describes the profile shortcut destination accurately", () => {
    renderDesktop();
    const shortcut = screen.getByRole("button", { name: "MyProfile.exe" });
    fireEvent.mouseDown(shortcut, { clientX: 48, clientY: 60 });
    fireEvent.mouseUp(shortcut);
    expect(
      screen.getByRole("link", { name: "VIEW_LINKEDIN_PROFILE" }),
    ).toHaveAttribute("href", siteConfig.linkedinUrl);
    expect(screen.queryByText("DOWNLOAD_CV")).not.toBeInTheDocument();
  });
});
