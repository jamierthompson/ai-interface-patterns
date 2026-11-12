"use client";

import { useChat } from "@ai-sdk/react";
import { createChat } from "@shadcn/helpers/ai-sdk";
import type { ChatStatus, UIMessage } from "ai";
import { useCallback, useEffect, useId, useRef, useState } from "react";

/** What the scripted model sends back for one prompt. */
export interface Reply {
  /** Streamed as a reasoning part before the text. */
  reasoning?: string;
  text: string;
  /** Cut the text after this many characters and end the stream with an error. */
  failAt?: number;
}

export const ERROR_TEXT = "The provider closed the connection.";

/** The joined text of a message's text parts, or of its reasoning parts. */
export function partText(
  message: UIMessage | undefined,
  type: "text" | "reasoning" = "text",
): string {
  let out = "";
  for (const part of message?.parts ?? [])
    if (
      (part.type === "text" || part.type === "reasoning") &&
      part.type === type
    )
      out += part.text;
  return out;
}

/** How an assistant message looks, derived from the chat and never stored. */
export type MessageLook =
  "submitted" | "streaming" | "complete" | "stopped" | "error";

/**
 * For a turn that has been sent. `sendMessage` awaits before it sets
 * `submitted`, so for one render a sent turn is still `ready` with no reply:
 * that is drawn as submitted, never as a complete, empty answer.
 */
export function messageLook({
  status,
  stopped,
  assistant,
}: {
  status: ChatStatus;
  stopped: boolean;
  assistant: UIMessage | undefined;
}): MessageLook {
  if (status !== "ready") return status;
  if (!assistant) return "submitted";
  return stopped ? "stopped" : "complete";
}

/**
 * The real `useChat`, with no model and no network behind it: each prompt is
 * answered by `reply`, streamed through `@shadcn/helpers/ai-sdk` as the same UI
 * message stream a server would send. Every status and part state a demo shows
 * is the one `useChat` holds.
 */
export function useScriptedChat(
  reply: (prompt: string) => Reply,
  {
    delayMs = 50,
    latencyMs = 600,
  }: {
    /** Milliseconds between streamed words. */
    delayMs?: number;
    /** Milliseconds before the first chunk; `status` stays `submitted` meanwhile. */
    latencyMs?: number;
  } = {},
) {
  const replyRef = useRef(reply);
  const latencyRef = useRef(latencyMs);
  useEffect(() => {
    replyRef.current = reply;
    latencyRef.current = latencyMs;
  });

  const [transport] = useState(() =>
    createChat().transport({
      delayMs,
      fallback: ({ writer, messages }) => {
        const { reasoning, text, failAt } = replyRef.current(
          partText(messages.findLast((m) => m.role === "user")),
        );
        writer.sleep(latencyRef.current);
        if (reasoning) writer.reasoning(reasoning);
        writer.text(failAt === undefined ? text : text.slice(0, failAt));
        if (failAt !== undefined) writer.error(ERROR_TEXT);
      },
    }),
  );

  // `useChat` has no "stopped" status: a stopped turn returns to `ready`, and
  // only `onFinish` says it was aborted. `live` drops the report for a turn the
  // demo has already cleared away.
  const [stopped, setStopped] = useState(false);
  const live = useRef(false);
  // A stable id: without one, useChat makes a random id during render, which
  // a prerendered page cannot contain.
  const id = useId();
  const chat = useChat({
    id,
    transport,
    onFinish: ({ isAbort }) => {
      if (!live.current) return;
      live.current = false;
      setStopped(isAbort);
    },
  });
  const { sendMessage, setMessages, stop, clearError } = chat;

  /** Clear the conversation, cutting off any turn still streaming. */
  const reset = useCallback(() => {
    live.current = false;
    void stop();
    setMessages([]);
    clearError();
    setStopped(false);
  }, [clearError, setMessages, stop]);

  /** Send a prompt as the next user turn. */
  const send = useCallback(
    (prompt: string) => {
      live.current = true;
      setStopped(false);
      void sendMessage({ text: prompt });
    },
    [sendMessage],
  );

  /** Clear the conversation, then send a prompt as its first turn. */
  const restart = useCallback(
    (prompt: string) => {
      reset();
      send(prompt);
    },
    [reset, send],
  );

  /** Show a prompt and its finished reply at once, without streaming. */
  const show = useCallback(
    (prompt: string) => {
      reset();
      const { reasoning, text } = replyRef.current(prompt);
      setMessages(
        createChat()
          .user(prompt)
          .assistant(({ writer }) => {
            if (reasoning) writer.reasoning(reasoning);
            writer.text(text);
          })
          .get(),
      );
    },
    [reset, setMessages],
  );

  const last = chat.messages.at(-1);
  const assistant = last?.role === "assistant" ? last : undefined;

  return {
    ...chat,
    /** A turn is in progress: the composer shows Stop. */
    busy: chat.status === "submitted" || chat.status === "streaming",
    /** The last turn ended because it was stopped. */
    stopped,
    /** The latest assistant message, if the conversation ends with one. */
    assistant,
    text: partText(assistant),
    reasoning: partText(assistant, "reasoning"),
    send,
    restart,
    reset,
    show,
  };
}
