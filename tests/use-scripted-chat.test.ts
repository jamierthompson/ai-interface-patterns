import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  messageLook,
  type Reply,
  useScriptedChat,
} from "@/lib/use-scripted-chat";

const TEXT = "One two three four five six seven eight nine ten.";

function setup(reply: Reply = { text: TEXT }, delayMs = 0) {
  return renderHook(() =>
    useScriptedChat(() => reply, { delayMs, latencyMs: 0 }),
  );
}

describe("useScriptedChat", () => {
  it("walks the real statuses and lands on ready with the whole reply", async () => {
    const seen: string[] = [];
    const { result } = renderHook(() => {
      const chat = useScriptedChat(
        () => ({ reasoning: "Short.", text: TEXT }),
        { delayMs: 5, latencyMs: 30 },
      );
      if (seen.at(-1) !== chat.status) seen.push(chat.status);
      return chat;
    });
    act(() => result.current.send("Hi"));
    await waitFor(() => expect(result.current.text).toBe(TEXT));
    await waitFor(() => expect(result.current.status).toBe("ready"));
    expect(seen).toEqual(["ready", "submitted", "streaming", "ready"]);
    expect(result.current.text).toBe(TEXT);
    expect(result.current.reasoning).toBe("Short.");
    expect(result.current.stopped).toBe(false);
  });

  it("never looks complete between sending and the first chunk", async () => {
    const looks: string[] = [];
    const { result } = renderHook(() => {
      const chat = useScriptedChat(() => ({ text: TEXT }), {
        delayMs: 0,
        latencyMs: 10,
      });
      looks.push(messageLook(chat));
      return chat;
    });
    act(() => result.current.restart("Hi"));
    await waitFor(() => expect(result.current.status).toBe("ready"));
    await waitFor(() => expect(result.current.text).toBe(TEXT));
    const afterSend = looks.slice(looks.indexOf("submitted"));
    expect(afterSend.indexOf("complete")).toBe(afterSend.length - 1);
    expect(afterSend).not.toContain("stopped");
  });

  it("answers each prompt with its own reply", async () => {
    const { result } = renderHook(() =>
      useScriptedChat((prompt) => ({ text: `Echo ${prompt}` }), {
        delayMs: 0,
        latencyMs: 0,
      }),
    );
    act(() => result.current.send("a"));
    await waitFor(() => expect(result.current.text).toBe("Echo a"));
    act(() => result.current.send("b"));
    await waitFor(() => expect(result.current.text).toBe("Echo b"));
    expect(result.current.messages).toHaveLength(4);
  });

  it("keeps what had arrived when stopped, and reports the stop", async () => {
    const { result } = setup({ text: TEXT }, 20);
    act(() => result.current.send("Hi"));
    await waitFor(() => expect(result.current.text).not.toBe(""));
    await act(() => result.current.stop());
    await waitFor(() => expect(result.current.stopped).toBe(true));
    expect(result.current.status).toBe("ready");
    expect(TEXT.startsWith(result.current.text)).toBe(true);
    expect(result.current.text.length).toBeLessThan(TEXT.length);
  });

  it("fails part-way, keeping the partial text, with status error", async () => {
    const { result } = setup({ text: TEXT, failAt: 8 });
    act(() => result.current.send("Hi"));
    await waitFor(() => expect(result.current.status).toBe("error"));
    expect(result.current.text).toBe(TEXT.slice(0, 8));
    expect(result.current.busy).toBe(false);
  });

  it("shows a finished turn at once and clears on reset", () => {
    const { result } = setup({ text: TEXT });
    act(() => result.current.show("Hi"));
    expect(result.current.text).toBe(TEXT);
    expect(result.current.status).toBe("ready");
    act(() => result.current.reset());
    expect(result.current.messages).toEqual([]);
  });

  it("does not report a stop for a turn that was cleared away", async () => {
    const { result } = setup({ text: TEXT }, 20);
    act(() => result.current.send("Hi"));
    await waitFor(() => expect(result.current.text).not.toBe(""));
    act(() => result.current.reset());
    await waitFor(() => expect(result.current.status).toBe("ready"));
    expect(result.current.stopped).toBe(false);
  });
});
