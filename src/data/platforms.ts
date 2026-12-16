import type { Platform, PlatformType, PlatformTypeGroup } from '@/lib/types';
import { PLATFORM_TYPE_GROUPS } from '@/lib/types';

function pendingGuidance(name: string): string {
  return `Platform-specific configuration steps for ${name} are not documented yet in RoleKit. You can still copy a behaviour prompt and paste it into a chat with ${name} manually. Check ${name}'s official documentation for current instruction, project, or customisation options.`;
}

function platform(
  entry: Omit<Platform, 'group' | 'instructionMethods' | 'installationGuidance' | 'verificationStatus'>,
): Platform {
  const group = PLATFORM_TYPE_GROUPS.find((item) => item.type === entry.type)?.label ?? entry.type;
  return {
    ...entry,
    group,
    instructionMethods: ['unknown'],
    installationGuidance: pendingGuidance(entry.name),
    verificationStatus: 'pending',
  };
}

/**
 * The 28 initial AI applications in RoleKit's catalog.
 *
 * Verification status is intentionally honest: no platform-specific configuration
 * method has been verified against official documentation yet, so every entry uses
 * the `unknown` instruction method and `pending` verification status. Update an
 * entry only after confirming its details in official documentation.
 *
 * Ollama is intentionally omitted: it is a model runtime, not a chatbot application.
 */
export const PLATFORMS: readonly Platform[] = [
  // General-purpose AI assistants
  platform({
    id: 'chatgpt',
    name: 'ChatGPT',
    provider: 'OpenAI',
    website: 'https://chatgpt.com/',
    type: 'general-assistant',
    documentationUrl: 'https://help.openai.com/',
  }),
  platform({
    id: 'claude',
    name: 'Claude',
    provider: 'Anthropic',
    website: 'https://claude.ai/',
    type: 'general-assistant',
    documentationUrl: 'https://support.anthropic.com/',
  }),
  platform({
    id: 'google-gemini',
    name: 'Google Gemini',
    provider: 'Google',
    website: 'https://gemini.google.com/',
    type: 'general-assistant',
    documentationUrl: 'https://support.google.com/gemini/',
  }),
  platform({
    id: 'microsoft-copilot',
    name: 'Microsoft Copilot',
    provider: 'Microsoft',
    website: 'https://copilot.microsoft.com/',
    type: 'general-assistant',
    documentationUrl: 'https://support.microsoft.com/copilot',
  }),
  platform({
    id: 'grok',
    name: 'Grok',
    provider: 'xAI',
    website: 'https://grok.com/',
    type: 'general-assistant',
    documentationUrl: 'https://help.x.com/en/using-x/grok',
  }),
  platform({
    id: 'meta-ai',
    name: 'Meta AI',
    provider: 'Meta',
    website: 'https://www.meta.ai/',
    type: 'general-assistant',
    documentationUrl: 'https://www.meta.ai/',
  }),
  platform({
    id: 'deepseek',
    name: 'DeepSeek',
    provider: 'DeepSeek',
    website: 'https://chat.deepseek.com/',
    type: 'general-assistant',
    documentationUrl: 'https://www.deepseek.com/',
  }),
  platform({
    id: 'qwen',
    name: 'Qwen',
    provider: 'Alibaba Cloud',
    website: 'https://chat.qwen.ai/',
    type: 'general-assistant',
    documentationUrl: 'https://www.alibabacloud.com/help/en/model-studio/',
  }),
  platform({
    id: 'mistral-le-chat',
    name: 'Mistral Le Chat',
    provider: 'Mistral AI',
    website: 'https://chat.mistral.ai/',
    type: 'general-assistant',
    documentationUrl: 'https://docs.mistral.ai/',
  }),
  platform({
    id: 'kimi',
    name: 'Kimi',
    provider: 'Moonshot AI',
    website: 'https://www.kimi.com/',
    type: 'general-assistant',
    documentationUrl: 'https://platform.moonshot.ai/docs',
  }),
  platform({
    id: 'doubao',
    name: 'Doubao',
    provider: 'ByteDance',
    website: 'https://www.doubao.com/',
    type: 'general-assistant',
    documentationUrl: 'https://www.volcengine.com/docs',
  }),
  platform({
    id: 'ernie-bot',
    name: 'ERNIE Bot',
    provider: 'Baidu',
    website: 'https://yiyan.baidu.com/',
    type: 'general-assistant',
    documentationUrl: 'https://cloud.baidu.com/doc/WENXINWORKSHOP/index.html',
  }),
  platform({
    id: 'glm-z-ai',
    name: 'GLM / Z.ai',
    provider: 'Zhipu AI',
    website: 'https://chat.z.ai/',
    type: 'general-assistant',
    documentationUrl: 'https://docs.z.ai/',
  }),
  platform({
    id: 'minimax',
    name: 'MiniMax',
    provider: 'MiniMax',
    website: 'https://www.minimax.io/',
    type: 'general-assistant',
    documentationUrl: 'https://platform.minimaxi.com/document',
  }),

  // AI search and research
  platform({
    id: 'perplexity',
    name: 'Perplexity',
    provider: 'Perplexity AI',
    website: 'https://www.perplexity.ai/',
    type: 'search-research',
    documentationUrl: 'https://www.perplexity.ai/help-center',
  }),
  platform({
    id: 'you-com',
    name: 'You.com',
    provider: 'You.com',
    website: 'https://you.com/',
    type: 'search-research',
    documentationUrl: 'https://you.com/',
  }),
  platform({
    id: 'notebooklm',
    name: 'NotebookLM',
    provider: 'Google',
    website: 'https://notebooklm.google.com/',
    type: 'search-research',
    documentationUrl: 'https://support.google.com/notebooklm/',
  }),

  // Multi-model platforms
  platform({
    id: 'poe',
    name: 'Poe',
    provider: 'Quora',
    website: 'https://poe.com/',
    type: 'multi-model',
    documentationUrl: 'https://help.poe.com/',
  }),

  // AI companions and roleplay
  platform({
    id: 'character-ai',
    name: 'Character.AI',
    provider: 'Character.AI',
    website: 'https://character.ai/',
    type: 'companion-roleplay',
    documentationUrl: 'https://help.character.ai/',
  }),
  platform({
    id: 'replika',
    name: 'Replika',
    provider: 'Luka',
    website: 'https://replika.com/',
    type: 'companion-roleplay',
    documentationUrl: 'https://help.replika.com/',
  }),

  // Coding assistants
  platform({
    id: 'github-copilot',
    name: 'GitHub Copilot',
    provider: 'GitHub',
    website: 'https://github.com/features/copilot',
    type: 'coding-assistant',
    documentationUrl: 'https://docs.github.com/en/copilot',
  }),
  platform({
    id: 'cursor',
    name: 'Cursor',
    provider: 'Anysphere',
    website: 'https://cursor.com/',
    type: 'coding-assistant',
    documentationUrl: 'https://docs.cursor.com/',
  }),
  platform({
    id: 'windsurf',
    name: 'Windsurf',
    provider: 'Windsurf',
    website: 'https://windsurf.com/',
    type: 'coding-assistant',
    documentationUrl: 'https://docs.windsurf.com/',
  }),
  platform({
    id: 'opencode',
    name: 'OpenCode',
    provider: 'OpenCode',
    website: 'https://opencode.ai/',
    type: 'coding-assistant',
    documentationUrl: 'https://opencode.ai/docs/',
  }),

  // Local AI chat interfaces
  platform({
    id: 'open-webui',
    name: 'Open WebUI',
    provider: 'Open WebUI',
    website: 'https://openwebui.com/',
    type: 'local-chat',
    documentationUrl: 'https://docs.openwebui.com/',
  }),
  platform({
    id: 'lm-studio',
    name: 'LM Studio',
    provider: 'LM Studio',
    website: 'https://lmstudio.ai/',
    type: 'local-chat',
    documentationUrl: 'https://lmstudio.ai/docs',
  }),
  platform({
    id: 'jan',
    name: 'Jan',
    provider: 'Menlo Research',
    website: 'https://jan.ai/',
    type: 'local-chat',
    documentationUrl: 'https://jan.ai/docs',
  }),
  platform({
    id: 'anythingllm',
    name: 'AnythingLLM',
    provider: 'Mintplex Labs',
    website: 'https://anythingllm.com/',
    type: 'local-chat',
    documentationUrl: 'https://docs.anythingllm.com/',
  }),
];

export type PlatformId = string;

export const PLATFORM_IDS: readonly PlatformId[] = PLATFORMS.map((item) => item.id);
export const PLATFORM_ID_SET: ReadonlySet<string> = new Set(PLATFORM_IDS);

const platformById = new Map(PLATFORMS.map((item) => [item.id, item]));

export function getPlatformById(id: string): Platform | undefined {
  return platformById.get(id);
}

export function getPlatformName(id: string): string {
  return platformById.get(id)?.name ?? id;
}

export function getPlatformsByGroup(): Array<PlatformTypeGroup & { platforms: Platform[] }> {
  return PLATFORM_TYPE_GROUPS.map((group) => ({
    ...group,
    platforms: PLATFORMS.filter((item) => item.type === group.type),
  }));
}

export function isPlatformType(value: string): value is PlatformType {
  return PLATFORM_TYPE_GROUPS.some((group) => group.type === value);
}
