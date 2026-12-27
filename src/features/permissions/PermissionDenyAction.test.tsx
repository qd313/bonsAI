import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { PermissionDenyAction } from "./PermissionDenyAction";
import { FOCUS_RING_BTN_CLASS, SETTINGS_GLASS_BTN } from "../../styles/settingsGlassButton";

/* The browser stand-in rewrites a style's words (spaces in rgba), so compare with what it makes of the same words. */
const glass = (() => {
  const el = document.createElement("button");
  Object.assign(el.style, SETTINGS_GLASS_BTN);
  return { background: el.style.background, border: el.style.border, color: el.style.color };
})();

describe("PermissionDenyAction", () => {
  it("calls onJump with the capability when Open Permissions is pressed", () => {
    const onJump = vi.fn();
    render(
      <PermissionDenyAction
        capability="microphone_access"
        onJump={onJump}
      />,
    );
    fireEvent.click(screen.getByText("Open Permissions"));
    expect(onJump).toHaveBeenCalledWith("microphone_access");
  });

  it("renders Open Permissions as a D-pad stop (focusable), not a plain container", () => {
    /*
     * Measured on device 2026-09-03 (runs/PERM-JUMP-01-a-find-open-permissions.json): without
     * `focusable`, Steam treats the button's Focusable as a pass-through container and Down/Up
     * jump straight past it — same shape as the chat-slot row bug of 2026-08-30. `focusable` is
     * not in the fake harness's Steam-nav prop list, so it survives onto the rendered DOM node.
     */
    render(
      <PermissionDenyAction capability="microphone_access" onJump={() => {}} />,
    );
    expect(screen.getByText("Open Permissions").hasAttribute("focusable")).toBe(true);
  });

  it("is the plugin's gray button, as wide as its words, not Steam's white one", () => {
    // Board 24, tab 2 (.w-glass.fit): a white fill reads as "picked" while the highlight is elsewhere.
    const { container } = render(<PermissionDenyAction capability="microphone_access" onJump={() => {}} compact />);
    const button = container.querySelector("button")!;
    expect(button.style.background).toBe(glass.background);
    expect(button.style.border).toBe(glass.border);
    expect(button.style.color).toBe(glass.color);
    expect(button.style.minHeight).toBe("36px");
    expect(button.style.padding).toBe("6px 10px");
    expect(button.style.width).toBe("fit-content");
    // Gray hides Steam's own highlight, so the white frame has to come with it.
    expect(button.classList.contains(FOCUS_RING_BTN_CLASS)).toBe(true);
  });

  it("renders a custom message when provided", () => {
    render(
      <PermissionDenyAction
        capability="filesystem_write"
        message="Custom deny copy."
        onJump={() => {}}
      />,
    );
    expect(screen.getByText("Custom deny copy.")).toBeTruthy();
  });
});
