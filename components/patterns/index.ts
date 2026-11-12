import type { ComponentType } from "react";
import { ActivityLogDemo } from "./activity-log-demo";
import { AgentStatusDemo } from "./agent-status-demo";
import { AiLabelDemo } from "./ai-label-demo";
import { AiSummaryCardDemo } from "./ai-summary-card-demo";
import { ApprovalPromptDemo } from "./approval-prompt-demo";
import { ArtifactPanelDemo } from "./artifact-panel-demo";
import { AskAboutThisPageDemo } from "./ask-about-this-page-demo";
import { AttachmentPreviewDemo } from "./attachment-preview-demo";
import { AutonomyDialDemo } from "./autonomy-dial-demo";
import { BackgroundJobCardDemo } from "./background-job-card-demo";
import { BranchPickerDemo } from "./branch-picker-demo";
import { CapabilityEmptyStateDemo } from "./capability-empty-state-demo";
import { ComposerDemo } from "./composer-demo";
import { ContextChipsDemo } from "./context-chips-demo";
import { ContextMeterDemo } from "./context-meter-demo";
import { ConversationHistoryDemo } from "./conversation-history-demo";
import { DataUseNoticeDemo } from "./data-use-notice-demo";
import { DiffReviewDemo } from "./diff-review-demo";
import { ErrorRefusalStateDemo } from "./error-refusal-state-demo";
import { ExplainabilityPopoverDemo } from "./explainability-popover-demo";
import { FeedbackControlDemo } from "./feedback-control-demo";
import { FirstRunEducationDemo } from "./first-run-education-demo";
import { GenerateButtonDemo } from "./generate-button-demo";
import { GenerationProgressDemo } from "./generation-progress-demo";
import { GhostTextCompletionDemo } from "./ghost-text-completion-demo";
import { HitlGateDemo } from "./hitl-gate-demo";
import { InlineCitationDemo } from "./inline-citation-demo";
import { MemoryIndicatorDemo } from "./memory-indicator-demo";
import { MessageActionsDemo } from "./message-actions-demo";
import { MessageDemo } from "./message-demo";
import { MessageListDemo } from "./message-list-demo";
import { MistakesDisclaimerDemo } from "./mistakes-disclaimer-demo";
import { ModelModeSelectorDemo } from "./model-mode-selector-demo";
import { ModelVersionBadgeDemo } from "./model-version-badge-demo";
import { MultiAgentViewDemo } from "./multi-agent-view-demo";
import { NlCommandBarDemo } from "./nl-command-bar-demo";
import { PlanViewDemo } from "./plan-view-demo";
import { PreviewChatSplitDemo } from "./preview-chat-split-demo";
import { QuotaNoticeDemo } from "./quota-notice-demo";
import { ReasoningDisclosureDemo } from "./reasoning-disclosure-demo";
import { SafetyInterstitialDemo } from "./safety-interstitial-demo";
import { ScheduledTaskUiDemo } from "./scheduled-task-ui-demo";
import { SelectionAiMenuDemo } from "./selection-ai-menu-demo";
import { SmartAutofillDemo } from "./smart-autofill-demo";
import { SourcesPanelDemo } from "./sources-panel-demo";
import { StreamSkeletonDemo } from "./stream-skeleton-demo";
import { StreamingMarkdownDemo } from "./streaming-markdown-demo";
import { SuggestedPromptsDemo } from "./suggested-prompts-demo";
import { TerminalPanelDemo } from "./terminal-panel-demo";
import { ThinkingIndicatorDemo } from "./thinking-indicator-demo";
import { ToolCallCardDemo } from "./tool-call-card-demo";
import { UncertaintyDisplayDemo } from "./uncertainty-display-demo";
import { UndoRollbackDemo } from "./undo-rollback-demo";
import { VariationGridDemo } from "./variation-grid-demo";
import { VersionHistoryDemo } from "./version-history-demo";

/** Pattern id → its live demo. The file is `<id>-demo.tsx`. */
export const demos: Record<string, ComponentType> = {
  "activity-log": ActivityLogDemo,
  "agent-status": AgentStatusDemo,
  "ai-label": AiLabelDemo,
  "ai-summary-card": AiSummaryCardDemo,
  "approval-prompt": ApprovalPromptDemo,
  "artifact-panel": ArtifactPanelDemo,
  "ask-about-this-page": AskAboutThisPageDemo,
  "attachment-preview": AttachmentPreviewDemo,
  "autonomy-dial": AutonomyDialDemo,
  "background-job-card": BackgroundJobCardDemo,
  "branch-picker": BranchPickerDemo,
  "capability-empty-state": CapabilityEmptyStateDemo,
  composer: ComposerDemo,
  "context-chips": ContextChipsDemo,
  "context-meter": ContextMeterDemo,
  "conversation-history": ConversationHistoryDemo,
  "data-use-notice": DataUseNoticeDemo,
  "diff-review": DiffReviewDemo,
  "error-refusal-state": ErrorRefusalStateDemo,
  "explainability-popover": ExplainabilityPopoverDemo,
  "feedback-control": FeedbackControlDemo,
  "first-run-education": FirstRunEducationDemo,
  "generate-button": GenerateButtonDemo,
  "generation-progress": GenerationProgressDemo,
  "ghost-text-completion": GhostTextCompletionDemo,
  "hitl-gate": HitlGateDemo,
  "inline-citation": InlineCitationDemo,
  "memory-indicator": MemoryIndicatorDemo,
  message: MessageDemo,
  "message-actions": MessageActionsDemo,
  "message-list": MessageListDemo,
  "mistakes-disclaimer": MistakesDisclaimerDemo,
  "model-mode-selector": ModelModeSelectorDemo,
  "model-version-badge": ModelVersionBadgeDemo,
  "multi-agent-view": MultiAgentViewDemo,
  "nl-command-bar": NlCommandBarDemo,
  "plan-view": PlanViewDemo,
  "preview-chat-split": PreviewChatSplitDemo,
  "quota-notice": QuotaNoticeDemo,
  "reasoning-disclosure": ReasoningDisclosureDemo,
  "safety-interstitial": SafetyInterstitialDemo,
  "scheduled-task-ui": ScheduledTaskUiDemo,
  "selection-ai-menu": SelectionAiMenuDemo,
  "smart-autofill": SmartAutofillDemo,
  "sources-panel": SourcesPanelDemo,
  "stream-skeleton": StreamSkeletonDemo,
  "streaming-markdown": StreamingMarkdownDemo,
  "suggested-prompts": SuggestedPromptsDemo,
  "terminal-panel": TerminalPanelDemo,
  "thinking-indicator": ThinkingIndicatorDemo,
  "tool-call-card": ToolCallCardDemo,
  "uncertainty-display": UncertaintyDisplayDemo,
  "undo-rollback": UndoRollbackDemo,
  "variation-grid": VariationGridDemo,
  "version-history": VersionHistoryDemo,
};
