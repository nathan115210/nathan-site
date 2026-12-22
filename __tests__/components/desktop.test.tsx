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

describe("desktop shortcut interactions", () => {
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

  it("suppresses native long-press actions and moves an icon without opening it", () => {
    renderDesktop(375);
    const shortcut = screen.getByRole("button", { name: "CV.pdf" });
    const originalLeft = parseInt(shortcut.style.left, 10);
    const originalTop = parseInt(shortcut.style.top, 10);
    const label = screen.getByText("CV.pdf");
    expect(
      fireEvent.touchStart(label, {
        touches: [{ clientX: 48, clientY: 260 }],
      }),
    ).toBe(false);
    act(() => jest.advanceTimersByTime(800));
    expect(fireEvent.contextMenu(label)).toBe(false);
    expect(fireEvent.dragStart(label)).toBe(false);
    expect(
      fireEvent.touchMove(label, {
        touches: [{ clientX: 88, clientY: 280 }],
      }),
    ).toBe(false);
    fireEvent.touchEnd(label);
    expect(shortcut.style.left).toBe(`${originalLeft + 40}px`);
    expect(shortcut.style.top).toBe(`${originalTop + 20}px`);
    expect(
      screen.queryByRole("heading", { name: "Curriculum Vitae" }),
    ).not.toBeInTheDocument();
  });

  it("cleans up an interrupted touch gesture without opening a window", () => {
    renderDesktop(375);
    const shortcut = screen.getByRole("button", { name: "CV.pdf" });
    const originalLeft = shortcut.style.left;
    fireEvent.touchStart(shortcut, {
      touches: [{ clientX: 48, clientY: 260 }],
    });
    fireEvent.touchCancel(shortcut);
    fireEvent.touchMove(document, {
      touches: [{ clientX: 88, clientY: 280 }],
    });
    fireEvent.touchEnd(document);
    expect(shortcut.style.left).toBe(originalLeft);
    expect(
      screen.queryByRole("heading", { name: "Curriculum Vitae" }),
    ).not.toBeInTheDocument();
    fireEvent.touchStart(shortcut, {
      touches: [{ clientX: 48, clientY: 260 }],
    });
    fireEvent.touchEnd(shortcut);
    expect(
      screen.getByRole("heading", { name: "Curriculum Vitae" }),
    ).toBeVisible();
    // Normal long-press actions on links inside windows remain available.
    const link = screen.getByRole("link", { name: "VIEW_LINKEDIN_PROFILE" });
    expect(fireEvent.contextMenu(link)).toBe(true);
    expect(
      fireEvent.touchStart(link, { touches: [{ clientX: 48, clientY: 260 }] }),
    ).toBe(true);
  });

  it("preserves mouse dragging and ignores right-click activation", () => {
    renderDesktop();
    const shortcut = screen.getByRole("button", { name: "CV.pdf" });
    const originalLeft = parseInt(shortcut.style.left, 10);
    fireEvent.mouseDown(shortcut, { button: 2, clientX: 48, clientY: 260 });
    fireEvent.mouseUp(shortcut, { button: 2 });
    expect(
      screen.queryByRole("heading", { name: "Curriculum Vitae" }),
    ).not.toBeInTheDocument();
    fireEvent.mouseDown(shortcut, { clientX: 48, clientY: 260 });
    fireEvent.mouseMove(document, { clientX: 88, clientY: 280 });
    fireEvent.mouseUp(document);
    expect(shortcut.style.left).toBe(`${originalLeft + 40}px`);
    expect(
      screen.queryByRole("heading", { name: "Curriculum Vitae" }),
    ).not.toBeInTheDocument();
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
