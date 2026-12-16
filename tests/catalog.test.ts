import { describe, expect, it } from 'vitest';
import { CATEGORIES, CATEGORY_SLUGS } from '@/data/categories';
import { PLATFORMS, PLATFORM_IDS, getPlatformsByGroup } from '@/data/platforms';
import { INSTRUCTION_METHOD_LABELS, PLATFORM_TYPE_GROUPS } from '@/lib/types';

const expectedIds = [
  'chatgpt',
  'claude',
  'google-gemini',
  'microsoft-copilot',
  'grok',
  'meta-ai',
  'deepseek',
  'qwen',
  'mistral-le-chat',
  'kimi',
  'doubao',
  'ernie-bot',
  'glm-z-ai',
  'minimax',
  'perplexity',
  'you-com',
  'notebooklm',
  'poe',
  'character-ai',
  'replika',
  'github-copilot',
  'cursor',
  'windsurf',
  'opencode',
  'open-webui',
  'lm-studio',
  'jan',
  'anythingllm',
];

const expectedTypeById: Record<string, string> = {
  ...Object.fromEntries(expectedIds.slice(0, 14).map((id) => [id, 'general-assistant'])),
  perplexity: 'search-research',
  'you-com': 'search-research',
  notebooklm: 'search-research',
  poe: 'multi-model',
  'character-ai': 'companion-roleplay',
  replika: 'companion-roleplay',
  'github-copilot': 'coding-assistant',
  cursor: 'coding-assistant',
  windsurf: 'coding-assistant',
  opencode: 'coding-assistant',
  'open-webui': 'local-chat',
  'lm-studio': 'local-chat',
  jan: 'local-chat',
  anythingllm: 'local-chat',
};

describe('platform catalog', () => {
  it('contains exactly the 28 initial platforms and omits Ollama', () => {
    expect(PLATFORMS).toHaveLength(28);
    expect(PLATFORM_IDS).toEqual(expectedIds);
    expect(PLATFORM_IDS).not.toContain('ollama');
    expect(PLATFORMS.some((platform) => /ollama/i.test(`${platform.id} ${platform.name}`))).toBe(false);
  });

  it('assigns the correct group and type to every platform', () => {
    for (const platform of PLATFORMS) {
      expect(platform.type).toBe(expectedTypeById[platform.id]);
      const group = PLATFORM_TYPE_GROUPS.find((item) => item.type === platform.type);
      expect(group).toBeDefined();
      expect(platform.group).toBe(group?.label);
    }

    expect(PLATFORMS.find((p) => p.id === 'poe')?.type).toBe('multi-model');
    expect(PLATFORMS.find((p) => p.id === 'cursor')?.type).toBe('coding-assistant');
    expect(PLATFORMS.find((p) => p.id === 'opencode')?.type).toBe('coding-assistant');
    expect(PLATFORMS.find((p) => p.id === 'open-webui')?.type).toBe('local-chat');
    expect(PLATFORMS.find((p) => p.id === 'lm-studio')?.type).toBe('local-chat');
  });

  it('groups all platforms into the six catalog groups', () => {
    const grouped = getPlatformsByGroup();
    expect(grouped).toHaveLength(6);
    expect(Object.fromEntries(grouped.map((group) => [group.type, group.platforms.length]))).toEqual({
      'general-assistant': 14,
      'search-research': 3,
      'multi-model': 1,
      'companion-roleplay': 2,
      'coding-assistant': 4,
      'local-chat': 4,
    });
  });

  it('defines every required field with valid conceptual instruction methods', () => {
    const allowedMethods = new Set(Object.keys(INSTRUCTION_METHOD_LABELS));
    for (const platform of PLATFORMS) {
      expect(platform.id).toMatch(/^[a-z0-9-]+$/);
      expect(platform.name).toBeTruthy();
      expect(platform.provider).toBeTruthy();
      expect(platform.website).toMatch(/^https:\/\//);
      expect(platform.documentationUrl).toMatch(/^https:\/\//);
      expect(platform.installationGuidance.length).toBeGreaterThan(20);
      expect(platform.instructionMethods.length).toBeGreaterThan(0);
      for (const method of platform.instructionMethods) {
        expect(allowedMethods.has(method)).toBe(true);
      }
    }
  });

  it('represents unverified configuration details honestly', () => {
    for (const platform of PLATFORMS) {
      expect(['pending', 'unknown']).toContain(platform.verificationStatus);
      expect(platform.instructionMethods).toContain('unknown');
      expect(platform.installationGuidance).toMatch(/not documented yet/i);
    }
  });
});

describe('category catalog', () => {
  it('contains the 12 initial categories with expected names', () => {
    expect(CATEGORIES).toHaveLength(12);
    expect(CATEGORIES.map((category) => [category.slug, category.name])).toEqual([
      ['trading', 'Trading & Finance'],
      ['gaming', 'Gaming'],
      ['music', 'Music & Audio'],
      ['programming', 'Programming & Development'],
      ['learning', 'Learning & Education'],
      ['research', 'Research & Analysis'],
      ['productivity', 'Productivity'],
      ['writing', 'Writing & Communication'],
      ['creative', 'Creative & Design'],
      ['business', 'Business & Career'],
      ['lifestyle', 'Lifestyle'],
      ['general', 'General Assistants'],
    ]);
  });

  it('has unique slugs and complete metadata', () => {
    expect(new Set(CATEGORY_SLUGS).size).toBe(12);
    for (const category of CATEGORIES) {
      expect(category.slug).toMatch(/^[a-z0-9-]+$/);
      expect(category.name).toBeTruthy();
      expect(category.description).toBeTruthy();
      expect(category.icon).toBeTruthy();
    }
  });
});
