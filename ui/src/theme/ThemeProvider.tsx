'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import {
  applyTheme,
  DEFAULT_THEME,
  resetThemeVariables,
  themeToCssVariables,
  type PartialUiTheme,
  type UiThemeTokens,
} from './tokens';

export interface ThemeContextValue {
  theme: UiThemeTokens;
  /** Replaces current overrides on top of DEFAULT_THEME */
  setTheme: (next: PartialUiTheme) => void;
  /** Merges partial token updates into the active theme */
  updateTheme: (patch: PartialUiTheme) => void;
  /** Restores DEFAULT_THEME */
  resetTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export interface ThemeProviderProps {
  /** Initial or controlled partial theme overrides (e.g. from Tenant.themeConfig) */
  theme?: PartialUiTheme;
  /**
   * "global" writes CSS variables to document.documentElement (so portals like Modals/Toasts inherit them).
   * "scoped" writes CSS variables to a wrapping container div (ideal for side-by-side tenant theme previews).
   */
  scope?: 'global' | 'scoped';
  className?: string;
  children: ReactNode;
}

export function ThemeProvider({
  theme: initialTheme,
  scope = 'global',
  className,
  children,
}: ThemeProviderProps) {
  const [runtimeOverrides, setRuntimeOverrides] = useState<PartialUiTheme>({});
  const [hasReset, setHasReset] = useState(false);

  const resolvedTheme = useMemo<UiThemeTokens>(
    () =>
      hasReset
        ? { ...DEFAULT_THEME, ...runtimeOverrides }
        : { ...DEFAULT_THEME, ...initialTheme, ...runtimeOverrides },
    [hasReset, initialTheme, runtimeOverrides],
  );

  useEffect(() => {
    if (scope !== 'global') return;
    document.documentElement.classList.remove('dark');
    document.documentElement.style.colorScheme = 'light';
    try {
      window.localStorage.removeItem('atelier-saas-ui-theme-v3');
      window.localStorage.removeItem('atelier-ui-theme-v2');
      window.localStorage.removeItem('atelier-ui-theme-v1');
    } catch {
      // ignore storage errors
    }
    applyTheme(resolvedTheme);
    return () => {
      resetThemeVariables();
    };
  }, [resolvedTheme, scope]);

  const setTheme = useCallback((next: PartialUiTheme) => {
    setHasReset(true);
    setRuntimeOverrides(next);
  }, []);

  const updateTheme = useCallback((patch: PartialUiTheme) => {
    setRuntimeOverrides((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetTheme = useCallback(() => {
    setHasReset(true);
    setRuntimeOverrides({});
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({ theme: resolvedTheme, setTheme, updateTheme, resetTheme }),
    [resolvedTheme, setTheme, updateTheme, resetTheme],
  );

  if (scope === 'scoped') {
    const style = themeToCssVariables(resolvedTheme) as CSSProperties;
    return (
      <ThemeContext.Provider value={value}>
        <div style={style} className={className}>
          {children}
        </div>
      </ThemeContext.Provider>
    );
  }

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    return {
      theme: DEFAULT_THEME,
      setTheme: (next) => applyTheme({ ...DEFAULT_THEME, ...next }),
      updateTheme: (patch) => applyTheme(patch),
      resetTheme: () => resetThemeVariables(),
    };
  }
  return ctx;
}
