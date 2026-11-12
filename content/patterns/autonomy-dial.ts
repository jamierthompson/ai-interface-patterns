import type { Pattern } from "@/lib/patterns";

export const autonomyDial: Pattern = {
  id: "autonomy-dial",
  name: "Autonomy dial",
  section: "agents",
  summary:
    "A control for how much the agent does without asking. The current level is always visible, and a fixed list of actions asks at every level.",
  anatomy: [
    {
      part: "Current level",
      description:
        'A line that states the level in force: "Current level: Ask before edits". It stays visible while an agent is active.',
    },
    {
      part: "Levels",
      description:
        "A radio group ordered from least to most autonomy. Each level has a name and one sentence on what the agent does without asking.",
    },
    {
      part: "Always-ask list",
      description:
        "The actions that ask at every level: paying or denying a claim, emailing a policyholder, deleting a record.",
    },
    {
      part: "Warning",
      description:
        "Shown before the highest level takes effect. Says what changes and has its own confirm and cancel buttons.",
    },
    {
      part: "Lock notice",
      description:
        "When an administrator caps the level: who set the cap and which levels are unavailable.",
    },
  ],
  states: [
    {
      name: "Suggest only",
      description:
        "The agent proposes changes and makes none. The lowest level.",
    },
    {
      name: "Ask before edits",
      description:
        "Reads freely and asks before each change. The default for a new workspace.",
    },
    {
      name: "Auto-edit",
      description:
        "Edits records without asking. Still asks before anything leaves the system.",
    },
    {
      name: "Full auto",
      description:
        "Runs everything except the always-ask list. Takes effect only after the warning is confirmed.",
    },
    {
      name: "Locked",
      description:
        "A policy caps the level. Levels above the cap are disabled and say why.",
    },
  ],
  keyboard: [
    {
      keys: "Tab",
      action:
        "Enters the radio group at the selected level and leaves it in one stop.",
    },
    {
      keys: "↑ ↓",
      action:
        "Moves to the previous or next level and selects it. Landing on Full auto opens the warning and does not apply the level.",
    },
    {
      keys: "Space",
      action: "Selects the focused level.",
    },
    {
      keys: "Enter (on a warning button)",
      action:
        "Confirms or cancels Full auto. Focus then moves to the current level line.",
    },
  ],
  behaviors: [
    "A change applies to the running agent from its next action. It does not wait for the next run.",
    "The highest level is never the default and is never applied by arrowing past it.",
    "Until the warning is confirmed, the previous level stays in force and the current level line still shows it.",
    "The always-ask list is the same at every level and cannot be edited from this control.",
    "Lowering the level needs no confirmation.",
  ],
  accessibility: [
    {
      topic: "Semantics",
      detail:
        "A radio group labeled by its heading. Each radio is named by the level name and described by its sentence, so both are read.",
    },
    {
      topic: "Announcements",
      detail:
        'The current level line is role="status" and is announced when the level changes. The Full auto warning is role="alert".',
    },
    {
      topic: "Disabled levels",
      detail:
        'A locked level is disabled and its description is replaced by the reason. The text keeps full contrast and adds "Not available", so the lock is not signaled by dimming alone.',
    },
    {
      topic: "Focus",
      detail:
        "Selecting a level keeps focus on the radio. Confirming or canceling the warning removes its buttons, so focus moves to the current level line (tabindex -1).",
    },
    {
      topic: "Not color alone",
      detail:
        "The selected level is marked by the radio and by the current level line. The warning has an icon and a title.",
    },
  ],
  dos: [
    "Describe each level by what the agent will do without asking.",
    "Show the current level wherever the agent is working.",
    "Keep a list of actions that always ask and show it next to the levels.",
    "Default to a level that asks before changes.",
  ],
  donts: [
    "Don't hide the level in a settings page.",
    "Don't make the highest level one click or one arrow key away.",
    "Don't name levels with words that need a legend, such as Low, Medium, High.",
    "Don't let any level skip approval for money, messages to customers or deletion.",
  ],
  related: ["approval-prompt", "agent-status", "plan-view"],
  sources: [
    {
      label: "Claude Code permission modes",
      href: "https://code.claude.com/docs/en/permission-modes",
    },
    {
      label: "Smashing: Designing for agentic AI",
      href: "https://www.smashingmagazine.com/2026/02/designing-agentic-ai-practical-ux-patterns/",
    },
    {
      label: "WAI-ARIA APG: Radio group",
      href: "https://www.w3.org/WAI/ARIA/apg/patterns/radio/",
    },
  ],
};
