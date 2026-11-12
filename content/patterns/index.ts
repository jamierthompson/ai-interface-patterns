import { type Pattern, SECTIONS } from "@/lib/patterns";
import { activityLog } from "./activity-log";
import { agentStatus } from "./agent-status";
import { aiLabel } from "./ai-label";
import { aiSummaryCard } from "./ai-summary-card";
import { approvalPrompt } from "./approval-prompt";
import { artifactPanel } from "./artifact-panel";
import { askAboutThisPage } from "./ask-about-this-page";
import { attachmentPreview } from "./attachment-preview";
import { autonomyDial } from "./autonomy-dial";
import { backgroundJobCard } from "./background-job-card";
import { branchPicker } from "./branch-picker";
import { capabilityEmptyState } from "./capability-empty-state";
import { composer } from "./composer";
import { contextChips } from "./context-chips";
import { contextMeter } from "./context-meter";
import { conversationHistory } from "./conversation-history";
import { dataUseNotice } from "./data-use-notice";
import { diffReview } from "./diff-review";
import { errorRefusalState } from "./error-refusal-state";
import { explainabilityPopover } from "./explainability-popover";
import { feedbackControl } from "./feedback-control";
import { firstRunEducation } from "./first-run-education";
import { generateButton } from "./generate-button";
import { generationProgress } from "./generation-progress";
import { ghostTextCompletion } from "./ghost-text-completion";
import { hitlGate } from "./hitl-gate";
import { inlineCitation } from "./inline-citation";
import { memoryIndicator } from "./memory-indicator";
import { message } from "./message";
import { messageActions } from "./message-actions";
import { messageList } from "./message-list";
import { mistakesDisclaimer } from "./mistakes-disclaimer";
import { modelModeSelector } from "./model-mode-selector";
import { modelVersionBadge } from "./model-version-badge";
import { multiAgentView } from "./multi-agent-view";
import { nlCommandBar } from "./nl-command-bar";
import { planView } from "./plan-view";
import { previewChatSplit } from "./preview-chat-split";
import { quotaNotice } from "./quota-notice";
import { reasoningDisclosure } from "./reasoning-disclosure";
import { safetyInterstitial } from "./safety-interstitial";
import { scheduledTaskUi } from "./scheduled-task-ui";
import { selectionAiMenu } from "./selection-ai-menu";
import { smartAutofill } from "./smart-autofill";
import { sourcesPanel } from "./sources-panel";
import { streamSkeleton } from "./stream-skeleton";
import { streamingMarkdown } from "./streaming-markdown";
import { suggestedPrompts } from "./suggested-prompts";
import { terminalPanel } from "./terminal-panel";
import { thinkingIndicator } from "./thinking-indicator";
import { toolCallCard } from "./tool-call-card";
import { uncertaintyDisplay } from "./uncertainty-display";
import { undoRollback } from "./undo-rollback";
import { variationGrid } from "./variation-grid";
import { versionHistory } from "./version-history";

/** Every finished pattern, in site order. A pattern is listed on the site once it is here. */
export const patterns: Pattern[] = [
  aiSummaryCard,
  smartAutofill,
  selectionAiMenu,
  nlCommandBar,
  askAboutThisPage,
  contextChips,
  generateButton,
  ghostTextCompletion,
  diffReview,
  artifactPanel,
  previewChatSplit,
  variationGrid,
  versionHistory,
  generationProgress,
  streamSkeleton,
  toolCallCard,
  approvalPrompt,
  planView,
  hitlGate,
  agentStatus,
  autonomyDial,
  activityLog,
  backgroundJobCard,
  undoRollback,
  terminalPanel,
  scheduledTaskUi,
  multiAgentView,
  aiLabel,
  dataUseNotice,
  explainabilityPopover,
  feedbackControl,
  mistakesDisclaimer,
  modelVersionBadge,
  safetyInterstitial,
  uncertaintyDisplay,
  composer,
  message,
  thinkingIndicator,
  messageList,
  messageActions,
  streamingMarkdown,
  reasoningDisclosure,
  sourcesPanel,
  inlineCitation,
  suggestedPrompts,
  attachmentPreview,
  branchPicker,
  contextMeter,
  modelModeSelector,
  conversationHistory,
  errorRefusalState,
  quotaNotice,
  memoryIndicator,
  capabilityEmptyState,
  firstRunEducation,
];

export const getPattern = (id: string): Pattern | undefined =>
  patterns.find((pattern) => pattern.id === id);

/** Sections that have at least one pattern, each with its patterns. */
export const patternsBySection = SECTIONS.map((section) => ({
  ...section,
  patterns: patterns.filter((pattern) => pattern.section === section.id),
})).filter((section) => section.patterns.length > 0);
