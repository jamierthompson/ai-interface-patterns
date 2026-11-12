"use client";

import {
  RiAddLine,
  RiCheckLine,
  RiCloseLine,
  RiDeleteBinLine,
  RiMoreLine,
  RiPencilLine,
  RiPushpinLine,
  RiSearchLine,
  RiUnpinLine,
} from "@remixicon/react";
import {
  type FormEvent,
  type KeyboardEvent,
  type RefObject,
  useEffect,
  useRef,
  useState,
} from "react";
import { flushSync } from "react-dom";
import { DemoFrame } from "@/components/demo-frame";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";

const STATES = [
  { id: "populated", label: "Populated" },
  { id: "searching", label: "Searching" },
  { id: "no-results", label: "No results" },
  { id: "renaming", label: "Renaming" },
  { id: "empty", label: "Empty" },
] as const;
type DemoState = (typeof STATES)[number]["id"];

const GROUPS = ["Today", "Yesterday", "Previous 7 days"] as const;
type Group = (typeof GROUPS)[number];

interface Thread {
  id: string;
  title: string;
  group: Group;
  pinned: boolean;
}

const THREADS: Thread[] = [
  { id: "t1", title: "Riverside open claims", group: "Today", pinned: false },
  {
    id: "t2",
    title: "Water damage estimate for CL-20418",
    group: "Today",
    pinned: false,
  },
  {
    id: "t3",
    title: "Denial letter draft, CL-20391",
    group: "Yesterday",
    pinned: false,
  },
  {
    id: "t4",
    title: "Adjuster workload this week",
    group: "Yesterday",
    pinned: false,
  },
  {
    id: "t5",
    title: "Coverage limits on policy HO-4471-2291",
    group: "Previous 7 days",
    pinned: false,
  },
  {
    id: "t6",
    title: "Storm claims by ZIP code",
    group: "Previous 7 days",
    pinned: false,
  },
];

const PRESETS: Record<
  DemoState,
  { threads: Thread[]; query: string; renamingId: string | null }
> = {
  populated: { threads: THREADS, query: "", renamingId: null },
  searching: { threads: THREADS, query: "claims", renamingId: null },
  "no-results": { threads: THREADS, query: "windscreen", renamingId: null },
  renaming: { threads: THREADS, query: "", renamingId: "t1" },
  empty: { threads: [], query: "", renamingId: null },
};

export function ConversationHistoryDemo() {
  const [threads, setThreads] = useState<Thread[]>(THREADS);
  const [currentId, setCurrentId] = useState("t1");
  const [query, setQuery] = useState("");
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState("");
  // The dialog keeps its thread while it animates out, so the title does not blank.
  const [deleteTarget, setDeleteTarget] = useState<Thread | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [notice, setNotice] = useState("");

  const created = useRef(0);
  const searchField = useRef<HTMLInputElement>(null);
  const renameField = useRef<HTMLInputElement>(null);
  const newButton = useRef<HTMLButtonElement>(null);
  /** Set when Rename is chosen from a menu: the field should take focus. */
  const focusRename = useRef(false);
  /** Set when a menu item hands focus on, so the menu does not pull it back. */
  const menuKeepsFocus = useRef(true);
  /** Where focus goes when the delete dialog closes. */
  const afterDelete = useRef("");

  const needle = query.trim().toLowerCase();
  const matches = needle
    ? threads.filter((thread) => thread.title.toLowerCase().includes(needle))
    : threads;

  const state: DemoState =
    threads.length === 0
      ? "empty"
      : renamingId
        ? "renaming"
        : needle
          ? matches.length > 0
            ? "searching"
            : "no-results"
          : "populated";

  // Runs after the rename field has mounted. Only a menu choice sets the flag,
  // so forcing the Renaming state from the switcher does not steal focus.
  useEffect(() => {
    if (!renamingId || !focusRename.current) return;
    focusRename.current = false;
    renameField.current?.focus();
    renameField.current?.select();
  }, [renamingId]);

  function pick(next: DemoState) {
    const preset = PRESETS[next];
    setThreads(preset.threads);
    setQuery(preset.query);
    setRenamingId(preset.renamingId);
    setRenameDraft(
      preset.threads.find((thread) => thread.id === preset.renamingId)?.title ??
        "",
    );
    setCurrentId("t1");
    setNotice("");
  }

  function clearSearch() {
    setQuery("");
    // The Clear button is removed with the query.
    searchField.current?.focus();
  }

  function newThread() {
    created.current += 1;
    const id = `new-${created.current}`;
    setThreads((all) => [
      { id, title: "New conversation", group: "Today", pinned: false },
      ...all,
    ]);
    setCurrentId(id);
    setQuery("");
    setNotice("New conversation started");
  }

  function startRename(thread: Thread) {
    focusRename.current = true;
    menuKeepsFocus.current = false;
    setRenameDraft(thread.title);
    setRenamingId(thread.id);
  }

  function endRename(id: string, title?: string) {
    flushSync(() => {
      if (title) {
        setThreads((all) =>
          all.map((thread) =>
            thread.id === id ? { ...thread, title } : thread,
          ),
        );
        setNotice(`Renamed to ${title}`);
      }
      setRenamingId(null);
    });
    // The field is gone; focus goes back to the conversation it named.
    document.getElementById(`thread-${id}`)?.focus();
  }

  function togglePin(thread: Thread) {
    menuKeepsFocus.current = false;
    flushSync(() => {
      setThreads((all) =>
        all.map((item) =>
          item.id === thread.id ? { ...item, pinned: !item.pinned } : item,
        ),
      );
      setNotice(`${thread.pinned ? "Unpinned" : "Pinned"} ${thread.title}`);
    });
    // The row has moved to another group and been drawn again. Focus follows
    // it to the same menu button.
    document.getElementById(`thread-menu-${thread.id}`)?.focus();
  }

  function askDelete(thread: Thread) {
    menuKeepsFocus.current = false;
    afterDelete.current = `thread-menu-${thread.id}`;
    setDeleteTarget(thread);
    setDeleteOpen(true);
  }

  function confirmDelete() {
    if (!deleteTarget) return;
    const index = threads.findIndex((thread) => thread.id === deleteTarget.id);
    const rest = threads.filter((thread) => thread.id !== deleteTarget.id);
    const neighbor = rest[index] ?? rest[index - 1];
    afterDelete.current = neighbor ? `thread-${neighbor.id}` : "";
    setThreads(rest);
    if (currentId === deleteTarget.id) setCurrentId(neighbor?.id ?? "");
    setNotice(`Deleted ${deleteTarget.title}`);
    setDeleteOpen(false);
  }

  const sections = [
    { label: "Pinned", items: matches.filter((thread) => thread.pinned) },
    ...GROUPS.map((group) => ({
      label: group as string,
      items: matches.filter(
        (thread) => !thread.pinned && thread.group === group,
      ),
    })),
  ].filter((section) => section.items.length > 0);

  return (
    <DemoFrame
      states={STATES}
      value={state}
      onValueChange={pick}
      hint="Search, switch conversation, then open a row's menu to rename, pin or delete it."
    >
      <nav
        aria-label="Conversations"
        className="mx-auto flex w-full max-w-sm flex-col gap-3 rounded-lg border bg-card p-3"
      >
        <span role="status" className="sr-only">
          {notice}
        </span>

        <div className="flex items-center justify-between gap-2">
          <h3 className="px-1 text-sm font-medium">Conversations</h3>
          <Button
            ref={newButton}
            variant="outline"
            size="sm"
            onClick={newThread}
          >
            <RiAddLine />
            New
            <span className="sr-only"> conversation</span>
          </Button>
        </div>

        {threads.length === 0 ? (
          <div className="flex flex-col items-center gap-1 px-4 py-8 text-center">
            <p className="text-sm font-medium">No conversations yet</p>
            <p className="text-sm text-muted-foreground">
              Conversations about claims and policies are kept here.
            </p>
          </div>
        ) : (
          <>
            <InputGroup>
              <InputGroupAddon>
                <RiSearchLine aria-hidden="true" />
              </InputGroupAddon>
              <InputGroupInput
                ref={searchField}
                type="search"
                aria-label="Search conversations"
                placeholder="Search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Escape" && query) {
                    event.preventDefault();
                    setQuery("");
                  }
                }}
              />
              {query ? (
                <InputGroupAddon align="inline-end">
                  <InputGroupButton
                    size="icon-xs"
                    aria-label="Clear search"
                    onClick={clearSearch}
                  >
                    <RiCloseLine />
                  </InputGroupButton>
                </InputGroupAddon>
              ) : null}
            </InputGroup>

            {/* Always mounted, so the count is announced when it changes. */}
            <p
              role="status"
              className={
                needle ? "px-1 text-xs text-muted-foreground" : "sr-only"
              }
            >
              {needle
                ? matches.length === 0
                  ? `No conversations match “${query.trim()}”.`
                  : `${matches.length} ${matches.length === 1 ? "conversation matches" : "conversations match"} “${query.trim()}”.`
                : ""}
            </p>

            {needle && matches.length === 0 ? (
              <Button
                variant="outline"
                size="sm"
                className="self-start"
                onClick={clearSearch}
              >
                Clear search
              </Button>
            ) : null}

            {sections.map((section) => {
              const headingId = `threads-${section.label.toLowerCase().replaceAll(" ", "-")}`;
              return (
                <section
                  key={section.label}
                  aria-labelledby={headingId}
                  className="flex flex-col gap-1"
                >
                  <h4
                    id={headingId}
                    className="flex items-center gap-1 px-1 text-xs font-medium text-muted-foreground"
                  >
                    {section.label === "Pinned" ? (
                      <RiPushpinLine aria-hidden="true" className="size-3" />
                    ) : null}
                    {section.label}
                  </h4>
                  <ul className="flex flex-col gap-0.5">
                    {section.items.map((thread) => (
                      <li key={thread.id} className="flex items-center gap-1">
                        {renamingId === thread.id ? (
                          <RenameForm
                            fieldRef={renameField}
                            original={thread.title}
                            value={renameDraft}
                            onValueChange={setRenameDraft}
                            onSave={(title) => endRename(thread.id, title)}
                            onCancel={() => endRename(thread.id)}
                          />
                        ) : (
                          <>
                            <Button
                              id={`thread-${thread.id}`}
                              variant="ghost"
                              size="sm"
                              className="min-w-0 flex-1 justify-start font-normal aria-[current=true]:bg-muted aria-[current=true]:font-semibold"
                              aria-current={
                                thread.id === currentId ? "true" : undefined
                              }
                              onClick={() => setCurrentId(thread.id)}
                            >
                              <span className="truncate">{thread.title}</span>
                            </Button>
                            <DropdownMenu
                              onOpenChange={(open) => {
                                if (open) menuKeepsFocus.current = true;
                              }}
                            >
                              {/* Always visible: a menu that appears on hover
                                  cannot be found by touch or keyboard. */}
                              <DropdownMenuTrigger
                                render={
                                  <Button
                                    id={`thread-menu-${thread.id}`}
                                    variant="ghost"
                                    size="icon-sm"
                                    aria-label={`Options for ${thread.title}`}
                                  />
                                }
                              >
                                <RiMoreLine />
                              </DropdownMenuTrigger>
                              <DropdownMenuContent
                                align="end"
                                className="w-40"
                                // Rename, Pin and Delete send focus somewhere
                                // new. Any other close returns it to the trigger.
                                finalFocus={() => menuKeepsFocus.current}
                              >
                                <DropdownMenuGroup>
                                  <DropdownMenuItem
                                    onClick={() => startRename(thread)}
                                  >
                                    <RiPencilLine />
                                    Rename
                                  </DropdownMenuItem>
                                  <DropdownMenuItem
                                    onClick={() => togglePin(thread)}
                                  >
                                    {thread.pinned ? (
                                      <RiUnpinLine />
                                    ) : (
                                      <RiPushpinLine />
                                    )}
                                    {thread.pinned ? "Unpin" : "Pin"}
                                  </DropdownMenuItem>
                                </DropdownMenuGroup>
                                <DropdownMenuSeparator />
                                <DropdownMenuGroup>
                                  <DropdownMenuItem
                                    variant="destructive"
                                    onClick={() => askDelete(thread)}
                                  >
                                    <RiDeleteBinLine />
                                    Delete…
                                  </DropdownMenuItem>
                                </DropdownMenuGroup>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </>
                        )}
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}
          </>
        )}

        <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
          <AlertDialogContent
            // Cancel returns to the row's menu button. After a delete that row
            // is gone, so focus goes to the next conversation, or to New.
            finalFocus={() =>
              document.getElementById(afterDelete.current) ?? newButton.current
            }
          >
            <AlertDialogHeader>
              <AlertDialogTitle>Delete this conversation?</AlertDialogTitle>
              <AlertDialogDescription>
                “{deleteTarget?.title}” and its messages will be removed. This
                cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction variant="destructive" onClick={confirmDelete}>
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </nav>
    </DemoFrame>
  );
}

interface RenameFormProps {
  fieldRef: RefObject<HTMLInputElement | null>;
  original: string;
  value: string;
  onValueChange: (value: string) => void;
  /** Called with nothing when the name is empty or unchanged. */
  onSave: (title?: string) => void;
  onCancel: () => void;
}

function RenameForm({
  fieldRef,
  original,
  value,
  onValueChange,
  onSave,
  onCancel,
}: RenameFormProps) {
  function submit(event: FormEvent) {
    event.preventDefault();
    const title = value.trim();
    onSave(title && title !== original ? title : undefined);
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      onCancel();
    }
  }

  return (
    <form
      aria-label={`Rename ${original}`}
      onSubmit={submit}
      className="flex min-w-0 flex-1 items-center gap-1"
    >
      <Input
        ref={fieldRef}
        aria-label="Conversation name"
        className="h-8 min-w-0 flex-1"
        value={value}
        onChange={(event) => onValueChange(event.target.value)}
        onKeyDown={onKeyDown}
      />
      <Button
        type="submit"
        variant="ghost"
        size="icon-sm"
        aria-label="Save name"
      >
        <RiCheckLine />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label="Cancel rename"
        onClick={onCancel}
      >
        <RiCloseLine />
      </Button>
    </form>
  );
}
