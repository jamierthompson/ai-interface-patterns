"use client";

import {
  RiArrowUpLine,
  RiBrainLine,
  RiFileTextLine,
  RiQuestionLine,
  RiShieldCheckLine,
  RiThumbUpLine,
} from "@remixicon/react";
import {
  type FormEvent,
  type KeyboardEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { DemoFrame } from "@/components/demo-frame";
import { Badge } from "@/components/ui/badge";
import { Bubble, BubbleContent } from "@/components/ui/bubble";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupTextarea,
} from "@/components/ui/input-group";
import { Marker, MarkerContent } from "@/components/ui/marker";
import { Message, MessageContent } from "@/components/ui/message";
import { messageLook, useScriptedChat } from "@/lib/use-scripted-chat";

const STATES = [
  { id: "unseen", label: "Unseen" },
  { id: "seen", label: "Seen" },
  { id: "dismissed", label: "Dismissed" },
  { id: "reopened", label: "Reopened" },
  { id: "updated", label: "Updated" },
] as const;
type DemoState = (typeof STATES)[number]["id"];
type Guide = Exclude<DemoState, "seen">;

const TOPICS = [
  {
    icon: RiFileTextLine,
    title: "What it reads",
    detail:
      "Claims, policy documents and notes you can already open. Nothing else.",
  },
  {
    icon: RiBrainLine,
    title: "What it remembers",
    detail: "Nothing between chats, unless memory is turned on in Settings.",
  },
  {
    icon: RiShieldCheckLine,
    title: "How your data is used",
    detail:
      "Chats are not used to train models. Your administrator can see an audit log.",
  },
  {
    icon: RiThumbUpLine,
    title: "When it is wrong",
    detail:
      "Answers can be wrong. Check figures against the claim, and use the thumbs on a reply to report one.",
  },
];

const CHANGES = [
  {
    icon: RiFileTextLine,
    title: "It now reads adjuster notes",
    detail: "Notes on a claim are included in answers about that claim.",
  },
  {
    icon: RiBrainLine,
    title: "Memory is available",
    detail: "It is off until you turn it on in Settings.",
  },
];

const SAMPLE = "What's open on the Riverside account?";
const REPLY =
  "The Riverside account has three open claims. CL-20418 and CL-20455 are waiting on contractor estimates. CL-20502 is waiting on photos from the adjuster.";

export function FirstRunEducationDemo() {
  const [guide, setGuide] = useState<Guide>("unseen");
  const [question, setQuestion] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [announcement, setAnnouncement] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const help = useRef<HTMLButtonElement>(null);
  const composer = useRef<HTMLTextAreaElement>(null);
  const focusHeading = useRef(false);
  const chat = useScriptedChat(() => ({ text: REPLY }));

  // Sending a message without dismissing counts as having seen the guide.
  const state: DemoState =
    guide === "unseen" && question !== null ? "seen" : guide;
  const open = guide !== "dismissed";
  const whatsNew = guide === "updated";
  const canSend = draft.trim() !== "" && !chat.busy;

  // The guide was opened by the person, so its heading takes focus. This never
  // runs on mount or when the state switcher is used.
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs after the guide changes, once the heading is in the DOM.
  useEffect(() => {
    if (focusHeading.current) heading.current?.focus();
    focusHeading.current = false;
  }, [guide]);

  function pick(next: DemoState) {
    setGuide(next === "seen" ? "unseen" : next);
    setQuestion(next === "seen" ? SAMPLE : null);
    setDraft("");
    setAnnouncement("");
    if (next === "seen") chat.show(SAMPLE);
    else chat.reset();
  }

  function dismiss() {
    // Closing removes the button that was pressed. Focus goes back to the
    // Help button if the guide was opened from it, otherwise to the composer.
    if (guide === "reopened") help.current?.focus();
    else composer.current?.focus();
    setGuide("dismissed");
    setAnnouncement("Guide closed. It can be reopened from How this works.");
  }

  function openGuide() {
    setAnnouncement("");
    if (guide === "reopened" || guide === "unseen") {
      heading.current?.focus();
      return;
    }
    focusHeading.current = true;
    setGuide("reopened");
  }

  function submit(event?: FormEvent) {
    event?.preventDefault();
    if (!canSend) return;
    setQuestion(draft.trim());
    setDraft("");
    setAnnouncement("");
    chat.restart(draft.trim());
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      submit();
    }
  }

  return (
    <DemoFrame
      states={STATES}
      value={state}
      onValueChange={pick}
      hint="Dismiss the guide, then reopen it from How this works. The composer works the whole time: send a message without dismissing."
    >
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-medium">Claims assistant</h3>
          <Button ref={help} variant="outline" size="sm" onClick={openGuide}>
            <RiQuestionLine data-icon="inline-start" />
            How this works
          </Button>
        </div>

        <span role="status" className="sr-only">
          {announcement ||
            (messageLook(chat) === "complete" && question !== null
              ? "Response complete"
              : "")}
        </span>

        {open ? (
          // The guide is the first message in the thread, not a modal: no
          // overlay, no focus trap, and the composer stays usable.
          <Message role="article" aria-label="Assistant said">
            <MessageContent>
              <Card
                size="sm"
                role="region"
                aria-labelledby="first-run-guide-title"
                onKeyDown={(event) => {
                  if (event.key === "Escape") dismiss();
                }}
              >
                <CardHeader>
                  {whatsNew ? (
                    <Badge variant="secondary">Updated 3 November</Badge>
                  ) : null}
                  <CardTitle>
                    <h4
                      id="first-run-guide-title"
                      ref={heading}
                      tabIndex={-1}
                      className="rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
                      {whatsNew
                        ? "What changed in the assistant"
                        : "How this assistant works"}
                    </h4>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="flex flex-col gap-3">
                    {(whatsNew ? CHANGES : TOPICS).map(
                      ({ icon: Icon, title, detail }) => (
                        <li key={title} className="flex items-start gap-3">
                          <Icon
                            aria-hidden="true"
                            className="mt-0.5 size-4 shrink-0"
                          />
                          <p>
                            <span className="font-medium">{title}.</span>{" "}
                            {detail}
                          </p>
                        </li>
                      ),
                    )}
                  </ul>
                </CardContent>
                <CardFooter className="flex-wrap gap-2">
                  <Button size="sm" onClick={dismiss}>
                    {guide === "reopened" ? "Close" : "Got it"}
                  </Button>
                  {whatsNew ? (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        focusHeading.current = true;
                        setGuide("reopened");
                      }}
                    >
                      Read the full guide
                    </Button>
                  ) : null}
                </CardFooter>
              </Card>
            </MessageContent>
          </Message>
        ) : (
          <Marker>
            <MarkerContent>
              The guide is closed. It is under “How this works”.
            </MarkerContent>
          </Marker>
        )}

        {question !== null ? (
          <>
            <Message align="end" role="article" aria-label="You said">
              <MessageContent>
                <Bubble align="end">
                  <BubbleContent>{question}</BubbleContent>
                </Bubble>
              </MessageContent>
            </Message>
            <Message role="article" aria-label="Assistant said">
              <MessageContent>
                <Bubble variant="ghost">
                  <BubbleContent>{chat.text}</BubbleContent>
                </Bubble>
              </MessageContent>
            </Message>
          </>
        ) : null}

        <form aria-label="Message" onSubmit={submit} className="w-full">
          <InputGroup className="h-auto">
            <InputGroupTextarea
              ref={composer}
              aria-label="Message"
              placeholder="Ask about a claim…"
              rows={1}
              className="max-h-40 min-h-10"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={onKeyDown}
            />
            <InputGroupAddon align="block-end">
              <InputGroupButton
                type="submit"
                variant="default"
                size="icon-sm"
                className="ml-auto rounded-full"
                aria-label="Send message"
                aria-disabled={canSend ? undefined : true}
              >
                <RiArrowUpLine />
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
        </form>
      </div>
    </DemoFrame>
  );
}
