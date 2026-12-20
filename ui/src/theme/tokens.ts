export interface UiThemeTokens {
  /** Primary brand color (--navy) */
  navy: string;
  /** Primary brand hover / gradient end color (--navy-2) */
  navy2: string;
  /** Foreground text color on primary surfaces */
  primaryForeground: string;
  /** Optional custom gradient CSS string; defaults to linear-gradient(160deg, var(--navy), var(--navy-2)) */
  primaryGradient: string;

  /** Secondary accent color (--gold) */
  gold: string;
  /** Secondary accent hover color (--gold-2) */
  gold2: string;
  /** Foreground text color on secondary surfaces */
  secondaryForeground: string;

  /** Page canvas background (--bg) */
  bg: string;
  /** Card / elevated surface background (--card) */
  card: string;
  /** Subtle surface tint for table headers, hover fills, etc. */
  surfaceSubtle: string;
  /** Border / divider line color (--line) */
  line: string;
  /** Primary body text color */
  text: string;
  /** Muted secondary text color (--muted) */
  muted: string;
  /** Focus ring color */
  ring: string;

  /** Semantic status palette */
  success: string;
  successBg: string;
  successBorder: string;
  successText: string;

  warning: string;
  warningBg: string;
  warningBorder: string;
  warningText: string;

  danger: string;
  dangerBg: string;
  dangerBorder: string;
  dangerText: string;

  info: string;
  infoBg: string;
  infoBorder: string;
  infoText: string;
}

export type PartialUiTheme = Partial<UiThemeTokens>;

export const DEFAULT_THEME: UiThemeTokens = {
  navy: '#19284b',
  navy2: '#304674',
  primaryForeground: '#ffffff',
  primaryGradient: 'linear-gradient(160deg, var(--navy), var(--navy-2))',

  gold: '#476cf1',
  gold2: '#3456ca',
  secondaryForeground: '#ffffff',

  bg: '#eaf0f9',
  card: '#eff4fc',
  surfaceSubtle: '#e2e9f5',
  line: '#d6dfed',
  text: '#152341',
  muted: '#556785',
  ring: '#476cf1',

  success: '#059669',
  successBg: '#ecfdf5',
  successBorder: '#a7f3d0',
  successText: '#065f46',

  warning: '#d97706',
  warningBg: '#fffbeb',
  warningBorder: '#fde68a',
  warningText: '#92400e',

  danger: '#dc2626',
  dangerBg: '#fef2f2',
  dangerBorder: '#fecaca',
  dangerText: '#991b1b',

  info: '#476cf1',
  infoBg: '#eff6ff',
  infoBorder: '#bfdbfe',
  infoText: '#1e40af',
};

const TOKEN_TO_CSS_VARS: Record<keyof UiThemeTokens, readonly string[]> = {
  navy: ['--navy', '--ui-primary'],
  navy2: ['--navy-2', '--ui-primary-hover'],
  primaryForeground: ['--ui-primary-foreground'],
  primaryGradient: ['--ui-primary-gradient'],

  gold: ['--gold', '--ui-secondary'],
  gold2: ['--gold-2', '--ui-secondary-hover'],
  secondaryForeground: ['--ui-secondary-foreground'],

  bg: ['--bg', '--ui-bg'],
  card: ['--card', '--ui-card'],
  surfaceSubtle: ['--ui-surface-subtle'],
  line: ['--line', '--ui-line'],
  text: ['--ui-text'],
  muted: ['--muted', '--ui-muted'],
  ring: ['--ui-ring'],

  success: ['--ui-success'],
  successBg: ['--ui-success-bg'],
  successBorder: ['--ui-success-border'],
  successText: ['--ui-success-text'],

  warning: ['--ui-warning'],
  warningBg: ['--ui-warning-bg'],
  warningBorder: ['--ui-warning-border'],
  warningText: ['--ui-warning-text'],

  danger: ['--ui-danger'],
  dangerBg: ['--ui-danger-bg'],
  dangerBorder: ['--ui-danger-border'],
  dangerText: ['--ui-danger-text'],

  info: ['--ui-info'],
  infoBg: ['--ui-info-bg'],
  infoBorder: ['--ui-info-border'],
  infoText: ['--ui-info-text'],
};

export function themeToCssVariables(theme: PartialUiTheme): Record<string, string> {
  const vars: Record<string, string> = {};
  const entries = Object.entries(theme) as [keyof UiThemeTokens, string | undefined][];

  for (const [key, value] of entries) {
    if (value === undefined) continue;
    const cssVars = TOKEN_TO_CSS_VARS[key];
    if (!cssVars) continue;
    for (const cssVar of cssVars) {
      vars[cssVar] = value;
    }
  }

  return vars;
}

export function applyTheme(theme: PartialUiTheme, target?: HTMLElement): void {
  const el = target ?? (typeof document !== 'undefined' ? document.documentElement : null);
  if (!el) return;

  const vars = themeToCssVariables(theme);
  for (const [prop, val] of Object.entries(vars)) {
    el.style.setProperty(prop, val);
  }
}

export function resetThemeVariables(target?: HTMLElement): void {
  const el = target ?? (typeof document !== 'undefined' ? document.documentElement : null);
  if (!el) return;

  for (const cssVars of Object.values(TOKEN_TO_CSS_VARS)) {
    for (const prop of cssVars) {
      el.style.removeProperty(prop);
    }
  }
}
