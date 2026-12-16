export type Theme = 'dark' | 'light';

export const THEME_STORAGE_KEY = 'rolekit:theme';

/** Dark is the first-visit default; only an explicit saved "light" switches to light. */
export function resolveInitialTheme(stored: string | null | undefined): Theme {
  return stored === 'light' ? 'light' : 'dark';
}

export function nextTheme(current: Theme): Theme {
  return current === 'dark' ? 'light' : 'dark';
}
