export type PlatformType =
  | 'general-assistant'
  | 'search-research'
  | 'multi-model'
  | 'companion-roleplay'
  | 'coding-assistant'
  | 'local-chat';

export type InstructionMethod =
  | 'custom-instructions'
  | 'project-instructions'
  | 'custom-bots-assistants'
  | 'personalised-configuration'
  | 'first-message-instructions'
  | 'unknown';

export type VerificationStatus = 'verified' | 'pending' | 'unknown';

export interface Platform {
  id: string;
  name: string;
  provider: string;
  website: string;
  type: PlatformType;
  group: string;
  instructionMethods: readonly InstructionMethod[];
  installationGuidance: string;
  documentationUrl: string;
  verificationStatus: VerificationStatus;
}

export interface PlatformTypeGroup {
  type: PlatformType;
  label: string;
  description: string;
}

export const PLATFORM_TYPE_GROUPS: readonly PlatformTypeGroup[] = [
  {
    type: 'general-assistant',
    label: 'General-purpose AI assistants',
    description: 'Everyday chat assistants for conversation, writing, and analysis.',
  },
  {
    type: 'search-research',
    label: 'AI search and research',
    description: 'Tools built around web search, source review, and research.',
  },
  {
    type: 'multi-model',
    label: 'Multi-model platforms',
    description: 'One interface that gives access to several underlying models.',
  },
  {
    type: 'companion-roleplay',
    label: 'AI companions and roleplay',
    description: 'Conversational apps focused on characters, personas, and roleplay.',
  },
  {
    type: 'coding-assistant',
    label: 'Coding assistants',
    description: 'AI tools designed for programming, codebases, and developer workflows.',
  },
  {
    type: 'local-chat',
    label: 'Local AI chat interfaces',
    description: 'Chat front ends you run yourself, often against local models.',
  },
] as const;

export const PLATFORM_TYPE_LABELS: Record<PlatformType, string> = Object.fromEntries(
  PLATFORM_TYPE_GROUPS.map((group) => [group.type, group.label]),
) as Record<PlatformType, string>;

export const INSTRUCTION_METHOD_LABELS: Record<InstructionMethod, string> = {
  'custom-instructions': 'Custom Instructions',
  'project-instructions': 'Project Instructions',
  'custom-bots-assistants': 'Custom Bots / Custom Assistants',
  'personalised-configuration': 'Personalised AI configurations',
  'first-message-instructions': 'First Message / Conversation Instructions',
  unknown: 'Unknown / Not Documented',
};

export const VERIFICATION_STATUS_LABELS: Record<VerificationStatus, string> = {
  verified: 'Verified against official documentation',
  pending: 'Pending verification',
  unknown: 'Not documented',
};

export type PlatformSelection =
  | { kind: 'platform'; platformId: string }
  | { kind: 'other' }
  | { kind: 'unsure' };
