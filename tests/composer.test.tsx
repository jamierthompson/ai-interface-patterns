import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { ComposerDemo } from "@/components/patterns/composer-demo";

describe("composer", () => {
  it("soft-disables Send while the draft is empty", () => {
    render(<ComposerDemo />);
    const send = screen.getByRole("button", { name: "Send message" });
    expect(send).toHaveAttribute("aria-disabled", "true");
    expect(send).not.toBeDisabled();
  });

  it("turns Send into Stop on Enter, in the same element, keeping focus", async () => {
    const user = userEvent.setup();
    render(<ComposerDemo />);
    const textarea = screen.getByRole("textbox", { name: "Message" });
    const control = screen.getByRole("button", { name: "Send message" });

    await user.type(textarea, "Hello{Enter}");

    expect(control).toHaveAccessibleName("Stop generating");
    expect(textarea).toHaveFocus();
    expect(textarea).toHaveValue("");
  });

  it("does not send a second turn while one is pending, and keeps the draft on stop", async () => {
    const user = userEvent.setup();
    render(<ComposerDemo />);
    const textarea = screen.getByRole("textbox", { name: "Message" });

    await user.type(textarea, "First{Enter}");
    await user.type(textarea, "Second{Enter}");
    expect(
      screen.getByRole("button", { name: "Stop generating" }),
    ).toBeInTheDocument();
    expect(textarea).toHaveValue("Second");

    await user.keyboard("{Escape}");
    expect(
      screen.getByRole("button", { name: "Send message" }),
    ).toBeInTheDocument();
    expect(textarea).toHaveValue("Second");
  });

  it("inserts a newline on Shift+Enter", async () => {
    const user = userEvent.setup();
    render(<ComposerDemo />);
    const textarea = screen.getByRole("textbox", { name: "Message" });

    await user.type(textarea, "one{Shift>}{Enter}{/Shift}two");
    expect(textarea).toHaveValue("one\ntwo");
  });
});
