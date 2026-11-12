"use client";

import {
  RiAddLine,
  RiArrowUpLine,
  RiCloseLine,
  RiErrorWarningLine,
  RiFileExcel2Line,
  RiFilePdf2Line,
  RiImageLine,
  RiRefreshLine,
} from "@remixicon/react";
import { type FormEvent, type KeyboardEvent, useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { DemoFrame } from "@/components/demo-frame";
import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentGroup,
  AttachmentMedia,
  AttachmentTitle,
  AttachmentTrigger,
} from "@/components/ui/attachment";
import { Bubble, BubbleContent } from "@/components/ui/bubble";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupTextarea,
} from "@/components/ui/input-group";
import { Message, MessageContent } from "@/components/ui/message";
import { Spinner } from "@/components/ui/spinner";

const STATES = [
  { id: "uploading", label: "Uploading" },
  { id: "ready", label: "Ready" },
  { id: "error", label: "Error" },
  { id: "sent", label: "Sent" },
] as const;
type DemoState = (typeof STATES)[number]["id"];

type Kind = "PDF" | "Image" | "Spreadsheet";

interface FileItem {
  id: string;
  name: string;
  kind: Kind;
  size: string;
  /** What the preview dialog shows. No real file is read. */
  preview: string;
  status: "uploading" | "done" | "error";
  progress: number;
}

const ICON: Record<Kind, typeof RiFilePdf2Line> = {
  PDF: RiFilePdf2Line,
  Image: RiImageLine,
  Spreadsheet: RiFileExcel2Line,
};

const POOL: Omit<FileItem, "status" | "progress">[] = [
  {
    id: "claim-form",
    name: "claim-form.pdf",
    kind: "PDF",
    size: "2.4 MB",
    preview:
      "First notice of loss. Policy HO-4471-2291. Date of loss 3 March 2026. Cause: storm water through the kitchen ceiling.",
  },
  {
    id: "kitchen-ceiling",
    name: "kitchen-ceiling.jpg",
    kind: "Image",
    size: "3.1 MB",
    preview:
      "Photo of a kitchen ceiling with a brown water stain about one meter wide above the window.",
  },
  {
    id: "contractor-estimate",
    name: "contractor-estimate.xlsx",
    kind: "Spreadsheet",
    size: "86 KB",
    preview:
      "Harlow Restoration estimate for CL-20418. 12 line items. Total $8,400.",
  },
  {
    id: "adjuster-notes",
    name: "adjuster-notes.pdf",
    kind: "PDF",
    size: "410 KB",
    preview:
      "Site visit notes, 9 March 2026. Roof flashing lifted on the north side. Interior damage limited to the kitchen.",
  },
];

const file = (
  index: number,
  status: FileItem["status"],
  progress = 100,
): FileItem => ({ ...POOL[index], status, progress });

const SENT_TEXT = "Here are the claim form and a photo of the ceiling.";

interface Sent {
  text: string;
  files: FileItem[];
}

const PRESETS: Record<DemoState, { files: FileItem[]; sent: Sent | null }> = {
  uploading: { files: [file(0, "done"), file(1, "uploading", 30)], sent: null },
  ready: { files: [file(0, "done"), file(1, "done")], sent: null },
  error: { files: [file(0, "done"), file(1, "error", 0)], sent: null },
  sent: {
    files: [],
    sent: { text: SENT_TEXT, files: [file(0, "done"), file(1, "done")] },
  },
};

function fileDetail(item: FileItem) {
  if (item.status === "uploading") return `Uploading… ${item.progress}%`;
  if (item.status === "error") return "Upload failed. Connection lost.";
  return `${item.kind} · ${item.size}`;
}

interface FileCardProps {
  item: FileItem;
  onRemove?: () => void;
  onRetry?: () => void;
}

function FileCard({ item, onRemove, onRetry }: FileCardProps) {
  const Icon = ICON[item.kind];

  return (
    <Attachment role="listitem" state={item.status} size="sm">
      <AttachmentMedia>
        {item.status === "uploading" ? (
          // Decorative: the percentage beside it is the progress.
          <Spinner
            role="presentation"
            aria-label={undefined}
            aria-hidden
            className="motion-reduce:animate-none"
          />
        ) : item.status === "error" ? (
          <RiErrorWarningLine aria-hidden="true" />
        ) : (
          <Icon aria-hidden="true" />
        )}
      </AttachmentMedia>
      <AttachmentContent>
        {/* The stock shimmer lowers the name's contrast while it uploads. */}
        <AttachmentTitle className="shimmer-none">{item.name}</AttachmentTitle>
        <AttachmentDescription className="group-data-[state=error]/attachment:text-destructive">
          {fileDetail(item)}
        </AttachmentDescription>
      </AttachmentContent>

      {item.status === "done" ? (
        // The whole card opens the preview. Remove sits above it as a sibling,
        // so no control is nested in another.
        <Dialog>
          <AttachmentTrigger
            render={<DialogTrigger />}
            aria-label={`Preview ${item.name}`}
            className="rounded-xl"
          />
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{item.name}</DialogTitle>
              <DialogDescription>
                {item.kind} · {item.size}
              </DialogDescription>
            </DialogHeader>
            <p className="rounded-lg bg-muted p-4 text-sm">{item.preview}</p>
          </DialogContent>
        </Dialog>
      ) : null}

      {onRemove ? (
        <AttachmentActions>
          {item.status === "error" && onRetry ? (
            <AttachmentAction
              id={`attachment-retry-${item.id}`}
              aria-label={`Retry upload of ${item.name}`}
              onClick={onRetry}
            >
              <RiRefreshLine />
            </AttachmentAction>
          ) : null}
          <AttachmentAction
            id={`attachment-remove-${item.id}`}
            aria-label={
              item.status === "uploading"
                ? `Cancel upload of ${item.name}`
                : `Remove ${item.name}`
            }
            onClick={onRemove}
          >
            <RiCloseLine />
          </AttachmentAction>
        </AttachmentActions>
      ) : null}
    </Attachment>
  );
}

export function AttachmentPreviewDemo() {
  const [files, setFiles] = useState<FileItem[]>(PRESETS.ready.files);
  const [sent, setSent] = useState<Sent | null>(null);
  const [draft, setDraft] = useState("");

  const uploading = files.filter((item) => item.status === "uploading").length;
  const failed = files.filter((item) => item.status === "error");

  // The demo's state is read from the files, so it follows what happens to them.
  const state: DemoState =
    failed.length > 0
      ? "error"
      : uploading > 0
        ? "uploading"
        : files.length === 0 && sent
          ? "sent"
          : "ready";

  // Mock upload: every file in flight gains a few percent per tick.
  useEffect(() => {
    if (uploading === 0) return;
    const timer = setInterval(() => {
      setFiles((current) =>
        current.map((item) => {
          if (item.status !== "uploading") return item;
          const progress = Math.min(item.progress + 10, 100);
          return progress === 100
            ? { ...item, progress, status: "done" }
            : { ...item, progress };
        }),
      );
    }, 350);
    return () => clearInterval(timer);
  }, [uploading]);

  function pick(next: DemoState) {
    setFiles(PRESETS[next].files);
    setSent(PRESETS[next].sent);
    setDraft("");
  }

  const nextFile = POOL.find(
    (candidate) => !files.some((item) => item.id === candidate.id),
  );

  function attach() {
    if (!nextFile) return;
    setFiles((current) => [
      ...current,
      { ...nextFile, status: "uploading", progress: 0 },
    ]);
  }

  function remove(id: string) {
    const index = files.findIndex((item) => item.id === id);
    const neighbor = files[index + 1] ?? files[index - 1];
    // Render first, then move focus: the pressed button no longer exists.
    flushSync(() =>
      setFiles((current) => current.filter((item) => item.id !== id)),
    );
    document
      .getElementById(
        neighbor ? `attachment-remove-${neighbor.id}` : "attachment-add",
      )
      ?.focus();
  }

  function retry(id: string) {
    flushSync(() =>
      setFiles((current) =>
        current.map((item) =>
          item.id === id ? { ...item, status: "uploading", progress: 0 } : item,
        ),
      ),
    );
    // Retry is gone once the upload restarts; its neighbor takes the focus.
    document.getElementById(`attachment-remove-${id}`)?.focus();
  }

  const hasContent = draft.trim() !== "" || files.length > 0;
  const canSend = hasContent && uploading === 0 && failed.length === 0;

  function submit(event?: FormEvent) {
    event?.preventDefault();
    if (!canSend) return;
    setSent({ text: draft.trim(), files });
    setFiles([]);
    setDraft("");
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      submit();
    }
  }

  const summary =
    uploading > 0
      ? `Uploading ${uploading} of ${files.length} ${files.length === 1 ? "file" : "files"}. Send is available when it finishes.`
      : files.length === 0
        ? "No files attached."
        : failed.length > 0
          ? ""
          : `${files.length} ${files.length === 1 ? "file" : "files"} attached${nextFile ? "." : ". That is the limit for one message."}`;

  return (
    <DemoFrame
      states={STATES}
      value={state}
      onValueChange={pick}
      hint="Attach a file and watch it upload. Click a finished file to preview it, remove one, then send."
    >
      <div className="mx-auto flex w-full max-w-xl flex-col gap-4">
        {sent ? (
          <Message align="end" role="article" aria-label="You said">
            <MessageContent>
              {sent.text ? (
                <Bubble align="end">
                  <BubbleContent>{sent.text}</BubbleContent>
                </Bubble>
              ) : null}
              {sent.files.length > 0 ? (
                <AttachmentGroup
                  role="list"
                  aria-label="Files in this message"
                  className="max-w-full flex-wrap justify-end"
                >
                  {sent.files.map((item) => (
                    <FileCard key={item.id} item={item} />
                  ))}
                </AttachmentGroup>
              ) : null}
            </MessageContent>
          </Message>
        ) : null}

        <form
          aria-label="Message"
          onSubmit={submit}
          className="flex flex-col gap-2"
        >
          {files.length > 0 ? (
            <AttachmentGroup
              role="list"
              aria-label="Attachments"
              className="flex-wrap"
            >
              {files.map((item) => (
                <FileCard
                  key={item.id}
                  item={item}
                  onRemove={() => remove(item.id)}
                  onRetry={() => retry(item.id)}
                />
              ))}
            </AttachmentGroup>
          ) : null}

          <InputGroup className="h-auto">
            <InputGroupTextarea
              aria-label="Message"
              placeholder="Ask about these files…"
              rows={1}
              className="max-h-40 min-h-10"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={onKeyDown}
            />
            <InputGroupAddon align="block-end">
              <InputGroupButton
                id="attachment-add"
                size="icon-sm"
                aria-label="Attach a file"
                aria-disabled={nextFile ? undefined : true}
                onClick={attach}
              >
                <RiAddLine />
              </InputGroupButton>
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

          {/* Progress is announced as a count, not once per percent. */}
          <p role="status" className="min-h-4 text-xs text-muted-foreground">
            {summary}
          </p>
          {failed.length > 0 ? (
            <p role="alert" className="text-sm text-destructive">
              {failed.map((item) => item.name).join(", ")} did not upload. Retry
              or remove it to send.
            </p>
          ) : null}
        </form>
      </div>
    </DemoFrame>
  );
}
