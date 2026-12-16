// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { act, cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BehaviourCard } from '@/components/react/BehaviourCard';
import { CategoryCard } from '@/components/react/CategoryCard';
import { requestOpenPlatformSelector } from '@/lib/platform-store';
import { CopyButton } from '@/components/react/CopyButton';
import { InstallationGuide } from '@/components/react/InstallationGuide';
import { PlatformSelector } from '@/components/react/PlatformSelector';
import { PromptPanel } from '@/components/react/PromptPanel';
import { Explorer } from '@/components/react/Explorer';
import type { BehaviourIndexItem } from '@/lib/content';
import { clearSelectedPlatform, setSelectedPlatform } from '@/lib/platform-store';
import { nextTheme, resolveInitialTheme } from '@/lib/theme';

class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}

beforeEach(() => {
  vi.stubGlobal('ResizeObserver', ResizeObserverStub);
  if (!HTMLElement.prototype.hasPointerCapture) {
    HTMLElement.prototype.hasPointerCapture = () => false;
  }
  if (!HTMLElement.prototype.releasePointerCapture) {
    HTMLElement.prototype.releasePointerCapture = () => {};
  }
  if (!HTMLElement.prototype.scrollIntoView) {
    HTMLElement.prototype.scrollIntoView = () => {};
  }
  localStorage.clear();
  clearSelectedPlatform();
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function fullBehaviour(overrides: Partial<BehaviourIndexItem> = {}): BehaviourIndexItem {
  return {
    slug: 'editor-pair',
    title: 'Editor Pair',
    description: 'A focused coding partner for editor workflows.',
    categorySlug: 'programming',
    categoryName: 'Programming & Development',
    tags: ['editor', 'code-review', 'pairing', 'refactoring', 'extra-tag'],
    universal: false,
    supportedPlatformIds: ['cursor'],
    supportedPlatformNames: ['Cursor'],
    difficulty: 'intermediate',
    audience: 'Developers',
    featured: true,
    popular: false,
    addedAt: '2026-12-01',
    version: '1.0.0',
    compatibilityMode: 'platform-specific',
    compatibilityNotes: null,
    href: '/behaviours/editor-pair/',
    ...overrides,
  };
}

describe('BehaviourCard', () => {
  it('renders all fields for a fully populated behaviour and the compatibility state for the selected platform', () => {
    render(<BehaviourCard behaviour={fullBehaviour()} selectedPlatform={{ kind: 'platform', platformId: 'cursor' }} />);
    expect(screen.getByRole('link')).toHaveAttribute('href', '/behaviours/editor-pair/');
    expect(screen.getByText('Editor Pair')).toBeInTheDocument();
    expect(screen.getByText('A focused coding partner for editor workflows.')).toBeInTheDocument();
    expect(screen.getByText('Programming & Development')).toBeInTheDocument();
    expect(screen.getByText('Featured')).toBeInTheDocument();
    expect(screen.getByText('#editor')).toBeInTheDocument();
    expect(screen.getByText('+1')).toBeInTheDocument();
    expect(screen.getByText('Cursor')).toBeInTheDocument();
    expect(screen.getByText('Intermediate')).toBeInTheDocument();
    expect(screen.getByText('Developers')).toBeInTheDocument();
    expect(screen.getByText('Compatible with Cursor')).toBeInTheDocument();

    cleanup();
    render(<BehaviourCard behaviour={fullBehaviour()} selectedPlatform={{ kind: 'platform', platformId: 'claude' }} />);
    expect(screen.getByText('Not listed for Claude')).toBeInTheDocument();
  });

  it('omits optional difficulty, audience, featured badge, tags, and compatibility when not applicable', () => {
    render(
      <BehaviourCard
        behaviour={fullBehaviour({
          slug: 'universal-one',
          title: 'Universal One',
          description: 'Works anywhere.',
          tags: [],
          universal: true,
          supportedPlatformIds: [],
          supportedPlatformNames: [],
          difficulty: null,
          audience: null,
          featured: false,
          href: '/behaviours/universal-one/',
        })}
        selectedPlatform={null}
      />,
    );
    expect(screen.getByText('Works with any AI')).toBeInTheDocument();
    expect(screen.queryByText('Featured')).not.toBeInTheDocument();
    expect(screen.queryByText('Level:')).not.toBeInTheDocument();
    expect(screen.queryByText('For:')).not.toBeInTheDocument();
    expect(screen.queryByRole('list', { name: 'Tags' })).not.toBeInTheDocument();
    expect(screen.queryByText(/Compatible with/)).not.toBeInTheDocument();
  });

  it('renders every required field, compatibility hook, and link in the compact variant', () => {
    const { container } = render(
      <BehaviourCard
        variant="compact"
        behaviour={fullBehaviour()}
        selectedPlatform={{ kind: 'platform', platformId: 'cursor' }}
      />,
    );
    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('href', '/behaviours/editor-pair/');
    expect(link).toHaveAttribute('data-behaviour-slug', 'editor-pair');
    expect(link).toHaveAttribute('data-card-variant', 'compact');
    expect(screen.getByText('Editor Pair')).toBeInTheDocument();
    expect(screen.getByText('A focused coding partner for editor workflows.')).toBeInTheDocument();
    expect(screen.getByText('Programming & Development')).toBeInTheDocument();
    expect(screen.getByText('Featured')).toBeInTheDocument();
    expect(screen.getByText('#editor')).toBeInTheDocument();
    expect(screen.getByText('+1')).toBeInTheDocument();
    expect(screen.getByText('Cursor')).toBeInTheDocument();
    expect(screen.getByText('Intermediate')).toBeInTheDocument();
    expect(screen.getByText('Developers')).toBeInTheDocument();
    expect(screen.getByText('Compatible with Cursor')).toBeInTheDocument();
    expect(container.querySelector('[data-compat-state="compatible"]')).not.toBeNull();
  });

  it('preserves static compatibility hooks in the compact variant and omits optional fields when absent', () => {
    const { container } = render(
      <BehaviourCard
        variant="compact"
        behaviour={fullBehaviour({
          slug: 'universal-compact',
          title: 'Universal Compact',
          description: 'Works anywhere.',
          tags: [],
          universal: true,
          supportedPlatformIds: [],
          supportedPlatformNames: [],
          difficulty: null,
          audience: null,
          featured: false,
          href: '/behaviours/universal-compact/',
        })}
      />,
    );
    expect(screen.getByText('Works with any AI')).toBeInTheDocument();
    expect(screen.queryByText('Featured')).not.toBeInTheDocument();
    expect(screen.queryByText('Level:')).not.toBeInTheDocument();
    expect(screen.queryByText('For:')).not.toBeInTheDocument();
    expect(screen.queryByRole('list', { name: 'Tags' })).not.toBeInTheDocument();
    const badge = container.querySelector('[data-compat-badge]');
    expect(badge).not.toBeNull();
    expect(badge).toHaveAttribute('data-universal', 'true');
    expect(badge).toHaveAttribute('data-platform-ids', '');
    expect(screen.getByRole('link')).toHaveAttribute('data-card-variant', 'compact');
  });
});

describe('CategoryCard', () => {
  const category = {
    slug: 'trading',
    name: 'Trading & Finance',
    description: 'Market analysis, risk framing, and trading discipline.',
    icon: 'trending-up' as const,
  };

  it('renders category name, description, count, and base-aware link in both variants', () => {
    for (const variant of ['default', 'compact'] as const) {
      const { container } = render(<CategoryCard category={category} count={1} variant={variant} />);
      const link = screen.getByRole('link');
      expect(link).toHaveAttribute('href', '/categories/trading/');
      expect(link).toHaveAttribute('data-category-slug', 'trading');
      expect(link).toHaveAttribute('data-category-variant', variant);
      expect(screen.getByText('Trading & Finance')).toBeInTheDocument();
      expect(screen.getByText('Market analysis, risk framing, and trading discipline.')).toBeInTheDocument();
      expect(screen.getByText('1 behaviour')).toBeInTheDocument();
      expect(container.querySelector('[data-category-slug="trading"]')).not.toBeNull();
      cleanup();
    }
  });

  it('uses plural counts when provided and omits the count line when absent', () => {
    render(<CategoryCard category={category} count={2} variant="compact" />);
    expect(screen.getByText('2 behaviours')).toBeInTheDocument();
    cleanup();
    render(<CategoryCard category={category} variant="compact" />);
    expect(screen.queryByText(/behaviour/)).not.toBeInTheDocument();
  });
});

describe('CopyButton', () => {
  it('copies the exact text and announces success without claiming automatic configuration', async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    render(<CopyButton text="Exact prompt text" promptLabel="Universal prompt" />);

    await user.click(screen.getByRole('button', { name: 'Copy universal prompt' }));
    expect(writeText).toHaveBeenCalledWith('Exact prompt text');
    const status = screen.getByRole('status');
    expect(status).toHaveTextContent('Copied the universal prompt.');
    expect(status).toHaveTextContent('Paste it manually');
    expect(status.textContent).not.toMatch(/system prompt has been|automatically updated|automatically configured/i);
    expect(screen.getByRole('button', { name: 'Copy universal prompt' })).toHaveTextContent('Copied');
  });

  it('labels variation copy success states with the platform and variation', async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    render(
      <CopyButton
        text="Cursor-specific prompt"
        promptLabel="Cursor variant"
        isVariation
        platformName="Cursor"
      />,
    );
    await user.click(screen.getByRole('button', { name: 'Copy platform-specific prompt for Cursor' }));
    expect(writeText).toHaveBeenCalledWith('Cursor-specific prompt');
    const status = screen.getByRole('status');
    expect(status).toHaveTextContent('Copied the platform-specific prompt for Cursor (Cursor variant).');
  });

  it('shows failure feedback when the clipboard is unavailable and leaves the prompt selectable in the panel', async () => {
    const user = userEvent.setup();
    Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true });
    render(<PromptPanel universalPrompt="Selectable universal prompt" variations={[]} />);

    const preview = screen.getByLabelText('Prompt text');
    expect(preview).toHaveTextContent('Selectable universal prompt');
    expect(preview.tagName).toBe('PRE');

    await user.click(screen.getByRole('button', { name: 'Copy universal prompt' }));
    const status = screen.getByRole('status');
    expect(status).toHaveAttribute('data-copy-status', 'error');
    expect(status).toHaveTextContent("Couldn't access the clipboard");
    expect(status).toHaveTextContent('Select the prompt text above and copy it manually');
    expect(preview).toHaveTextContent('Selectable universal prompt');
  });
});

describe('PromptPanel platform variation resolution', () => {
  it('previews and copies the universal prompt when no variation applies', async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    const universalPrompt = '# Universal\n\nBe helpful.';
    render(
      <PromptPanel
        universalPrompt={universalPrompt}
        variations={[{ platform: 'cursor', label: 'Cursor variant', prompt: '# Cursor\n\nUse editor context.' }]}
      />,
    );
    const preview = screen.getByLabelText('Prompt text');
    expect(preview.textContent).toBe(universalPrompt);
    expect(preview).toHaveAttribute('data-prompt-kind', 'universal');
    await user.click(screen.getByRole('button', { name: 'Copy universal prompt' }));
    expect(writeText).toHaveBeenCalledWith(universalPrompt);
  });

  it('switches preview and copied text to a matching platform variation', async () => {
    setSelectedPlatform({ kind: 'platform', platformId: 'cursor' });
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    const variationPrompt = '# Cursor\n\nUse editor context.';
    render(
      <PromptPanel
        universalPrompt="# Universal\n\nBe helpful."
        variations={[{ platform: 'cursor', label: 'Cursor variant', prompt: variationPrompt }]}
      />,
    );

    const preview = screen.getByLabelText('Prompt text');
    await waitFor(() => expect(preview.textContent).toBe(variationPrompt));
    expect(preview).toHaveAttribute('data-prompt-kind', 'variation');
    expect(screen.getByText('Platform-specific: Cursor')).toBeInTheDocument();
    expect(screen.getByText(/Cursor variant/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Copy platform-specific prompt for Cursor' }));
    expect(writeText).toHaveBeenCalledWith(variationPrompt);
    expect(writeText.mock.calls[0][0]).toBe(preview.textContent);
    expect(screen.getByRole('status')).toHaveTextContent('Copied the platform-specific prompt for Cursor (Cursor variant).');
  });
});

describe('InstallationGuide states', () => {
  it('shows generic manual guidance and a non-blocking platform prompt when no platform is selected', () => {
    render(<InstallationGuide installationNotes="Copy manually; this does not change system prompts." />);
    expect(screen.getByText(/No AI selected yet/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Choose your AI' })).toBeInTheDocument();
    expect(screen.getByText('Generic manual steps')).toBeInTheDocument();
    expect(screen.getByText(/does not change a chatbot's system prompt or settings automatically/)).toBeInTheDocument();
    expect(screen.getByText(/Behaviour note:/)).toBeInTheDocument();
  });

  it('shows an explicit not-documented-yet notice and catalog methods for a pending platform', async () => {
    setSelectedPlatform({ kind: 'platform', platformId: 'chatgpt' });
    render(<InstallationGuide />);
    await waitFor(() => expect(screen.getByText('Platform-specific steps are not documented yet')).toBeInTheDocument());
    expect(screen.getByText('Pending verification')).toBeInTheDocument();
    expect(screen.getByText('Unknown / Not Documented')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Official documentation for ChatGPT/ })).toHaveAttribute(
      'href',
      'https://help.openai.com/',
    );
    expect(screen.getByText('Generic manual steps')).toBeInTheDocument();
    expect(screen.queryByText(/system prompt has been changed/i)).not.toBeInTheDocument();
  });

  it('handles Other AI and Not sure yet without inventing platform-specific instructions', async () => {
    setSelectedPlatform({ kind: 'other' });
    render(<InstallationGuide />);
    await waitFor(() => expect(screen.getByText(/Other AI isn't in the RoleKit catalog/)).toBeInTheDocument());
    expect(screen.getByText('Generic manual steps')).toBeInTheDocument();
    expect(screen.queryByText('Platform-specific steps are not documented yet')).not.toBeInTheDocument();

    cleanup();
    setSelectedPlatform({ kind: 'unsure' });
    render(<InstallationGuide />);
    await waitFor(() => expect(screen.getByText(/Not sure yet is saved as your choice/)).toBeInTheDocument());
    expect(screen.getByText('Generic manual steps')).toBeInTheDocument();
  });
});

describe('PlatformSelector', () => {
  it('searches, selects, changes, clears, and supports Other AI and Not sure yet while persisting the value', async () => {
    const user = userEvent.setup();
    render(<PlatformSelector listenForOpen={false} />);
    const trigger = () => screen.getByRole('button', { name: /Choose your AI platform/ });
    expect(trigger()).toHaveTextContent('Choose your AI');

    await user.click(trigger());
    const dialog = await screen.findByRole('dialog');
    const search = within(dialog).getByRole('searchbox', { name: 'Search platforms' });
    await user.type(search, 'cursor');
    expect(within(dialog).getByRole('button', { name: /Cursor/ })).toBeInTheDocument();
    expect(within(dialog).queryByRole('button', { name: /ChatGPT/ })).not.toBeInTheDocument();

    await user.click(within(dialog).getByRole('button', { name: /Cursor/ }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(trigger()).toHaveTextContent('Cursor');
    expect(JSON.parse(localStorage.getItem('rolekit:platform') ?? 'null')).toEqual({
      kind: 'platform',
      platformId: 'cursor',
    });

    await user.click(trigger());
    const dialog2 = await screen.findByRole('dialog');
    await user.type(within(dialog2).getByRole('searchbox', { name: 'Search platforms' }), 'anthropic');
    expect(within(dialog2).getByRole('button', { name: /Claude/ })).toBeInTheDocument();
    await user.click(within(dialog2).getByRole('button', { name: /Claude/ }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(trigger()).toHaveTextContent('Claude');
    expect(getSelectedPlatformForTest()).toEqual({ kind: 'platform', platformId: 'claude' });

    await user.click(trigger());
    const dialog3 = await screen.findByRole('dialog');
    await user.click(within(dialog3).getByRole('button', { name: 'Clear selection' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(trigger()).toHaveTextContent('Choose your AI');
    expect(localStorage.getItem('rolekit:platform')).toBeNull();

    await user.click(trigger());
    const dialog4 = await screen.findByRole('dialog');
    await user.type(within(dialog4).getByRole('searchbox', { name: 'Search platforms' }), 'zzzz-nothing');
    expect(within(dialog4).getByRole('status')).toHaveTextContent('No catalog platforms match');
    expect(within(dialog4).getByRole('button', { name: /Other AI/ })).toBeInTheDocument();
    await user.click(within(dialog4).getByRole('button', { name: /Not sure yet/ }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(trigger()).toHaveTextContent('Not sure yet');
    expect(getSelectedPlatformForTest()).toEqual({ kind: 'unsure' });

    await user.click(trigger());
    const dialog5 = await screen.findByRole('dialog');
    await user.click(within(dialog5).getByRole('button', { name: /Other AI/ }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(trigger()).toHaveTextContent('Other AI');
    expect(getSelectedPlatformForTest()).toEqual({ kind: 'other' });
  });
});

describe('PlatformSelector panel variant', () => {
  it('shows selection indicator and supports search, select, change, clear, and open-event behavior', async () => {
    const user = userEvent.setup();
    render(<PlatformSelector variant="panel" />);
    const trigger = () => screen.getByRole('button', { name: /Choose your AI platform/ });
    const indicator = () => document.querySelector('[data-selected-platform]');

    expect(indicator()).toHaveAttribute('data-selected-platform', 'none');
    expect(indicator()).toHaveTextContent('Choose your AI');
    expect(trigger()).toHaveTextContent('Choose your AI');

    await user.click(trigger());
    let dialog = await screen.findByRole('dialog');
    await user.type(within(dialog).getByRole('searchbox', { name: 'Search platforms' }), 'cursor');
    expect(within(dialog).getByRole('button', { name: /Cursor/ })).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: /Cursor/ }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(indicator()).toHaveAttribute('data-selected-platform', 'cursor');
    expect(indicator()).toHaveTextContent('Cursor');
    expect(trigger()).toHaveTextContent('Change AI');
    expect(localStorage.getItem('rolekit:platform')).toBe('{"kind":"platform","platformId":"cursor"}');

    await user.click(trigger());
    dialog = await screen.findByRole('dialog');
    await user.type(within(dialog).getByRole('searchbox', { name: 'Search platforms' }), 'anthropic');
    await user.click(within(dialog).getByRole('button', { name: /Claude/ }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(indicator()).toHaveAttribute('data-selected-platform', 'claude');
    expect(indicator()).toHaveTextContent('Claude');

    await user.click(trigger());
    dialog = await screen.findByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: 'Clear selection' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(indicator()).toHaveAttribute('data-selected-platform', 'none');
    expect(indicator()).toHaveTextContent('Choose your AI');
    expect(localStorage.getItem('rolekit:platform')).toBeNull();

    await act(async () => {
      requestOpenPlatformSelector();
    });
    dialog = await screen.findByRole('dialog');
    await user.type(within(dialog).getByRole('searchbox', { name: 'Search platforms' }), 'zzzz-nothing');
    expect(within(dialog).getByRole('status')).toHaveTextContent('No catalog platforms match');
    expect(within(dialog).getByRole('button', { name: /Other AI/ })).toBeInTheDocument();
  });
});

describe('Explorer island', () => {
  const explorerItems: BehaviourIndexItem[] = [
    fullBehaviour({
      slug: 'smc',
      title: 'SMC Trading Consultant',
      description: 'Market structure and risk.',
      categorySlug: 'trading',
      categoryName: 'Trading & Finance',
      tags: ['market-structure'],
      universal: true,
      supportedPlatformIds: [],
      supportedPlatformNames: [],
      href: '/behaviours/smc/',
    }),
    fullBehaviour({
      slug: 'mentor',
      title: 'Programming Mentor',
      description: 'Debugging and code review.',
      categorySlug: 'programming',
      categoryName: 'Programming & Development',
      tags: ['debugging'],
      universal: true,
      supportedPlatformIds: [],
      supportedPlatformNames: [],
      href: '/behaviours/mentor/',
    }),
    fullBehaviour({
      slug: 'editor-pair',
      title: 'Editor Pair',
      description: 'Cursor-focused pairing.',
      categorySlug: 'programming',
      categoryName: 'Programming & Development',
      tags: ['editor'],
      universal: false,
      supportedPlatformIds: ['cursor'],
      supportedPlatformNames: ['Cursor'],
      href: '/behaviours/editor-pair/',
    }),
  ];

  it('filters by combined search and category, filters by compatibility, and resets via the empty state controls', async () => {
    setSelectedPlatform({ kind: 'platform', platformId: 'claude' });
    const user = userEvent.setup();
    const { container } = render(<Explorer behaviours={explorerItems} />);
    const cardCount = () => container.querySelectorAll('[data-behaviour-slug]').length;
    expect(cardCount()).toBe(3);

    const search = screen.getByLabelText('Search behaviours');
    const category = screen.getByLabelText('Category');
    const compatible = screen.getByLabelText(/Only compatible with Claude/);
    expect(compatible).toBeEnabled();
    expect(compatible).not.toBeChecked();

    await user.type(search, 'cursor');
    expect(cardCount()).toBe(1);
    await user.selectOptions(category, 'programming');
    expect(cardCount()).toBe(1);
    await user.clear(search);
    expect(cardCount()).toBe(2);
    await user.click(compatible);
    expect(cardCount()).toBe(1);

    await user.type(search, 'no-such-behaviour');
    expect(cardCount()).toBe(0);
    expect(screen.getByText('No behaviours match your filters')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Clear search and filters' }));
    expect(cardCount()).toBe(3);
    expect(search).toHaveValue('');
    expect(category).toHaveValue('all');
    expect(compatible).not.toBeChecked();
  });

  it('disables the compatibility filter with Other AI or no selection', async () => {
    render(<Explorer behaviours={explorerItems} />);
    expect(screen.getByLabelText(/choose an AI first/)).toBeDisabled();

    cleanup();
    setSelectedPlatform({ kind: 'other' });
    render(<Explorer behaviours={explorerItems} />);
    expect(await screen.findByLabelText(/Other AI selected/)).toBeDisabled();

    cleanup();
    setSelectedPlatform({ kind: 'unsure' });
    render(<Explorer behaviours={explorerItems} />);
    expect(await screen.findByLabelText(/Not sure yet selected/)).toBeDisabled();
  });
});

describe('theme defaults', () => {
  it('defaults to dark on first visit and toggles between dark and light', () => {
    expect(resolveInitialTheme(null)).toBe('dark');
    expect(resolveInitialTheme('bogus')).toBe('dark');
    expect(resolveInitialTheme('dark')).toBe('dark');
    expect(resolveInitialTheme('light')).toBe('light');
    expect(nextTheme('dark')).toBe('light');
    expect(nextTheme('light')).toBe('dark');
  });
});

function getSelectedPlatformForTest() {
  const raw = localStorage.getItem('rolekit:platform');
  return raw ? JSON.parse(raw) : null;
}
