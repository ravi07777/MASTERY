import { THEMES, ThemeId, M3Colors } from '../theme/themes';
import { useThemeStore } from '../stores/themeStore';

type LegacyKeys = {
  text: string;
  textSecondary: string;
  textMuted: string;
  bg: string;
  bgCard: string;
  bgSurface: string;
  border: string;
  white: string;
  primaryLight: string;
  danger: string;
  accent: string;
  done: string;
  overdue: string;
  pushed: string;
  pending: string;
};

export type AppColors = M3Colors & LegacyKeys;

function buildAppColors(c: M3Colors): AppColors {
  return {
    ...c,
    text: c.onSurface,
    textSecondary: c.onSurfaceVariant,
    textMuted: c.onSurfaceVariant,
    bg: c.background,
    bgCard: c.surfaceVariant,
    bgSurface: c.surface,
    border: c.outlineVariant,
    white: '#FFFFFF',
    primaryLight: c.primary,
    danger: c.error,
    accent: c.tertiary,
    done: c.success,
    overdue: c.error,
    pushed: c.warning,
    pending: c.onSurfaceVariant,
  };
}

export function useColors(): AppColors {
  return buildAppColors(useThemeStore((s) => s.colors));
}

export function getThemeName(): ThemeId {
  return useThemeStore.getState().themeId;
}

export { THEMES, THEME_LIST } from '../theme/themes';
export type { M3Colors, ThemeId, ThemeMode } from '../theme/themes';

export const M3_SHAPE = { xs: 4, sm: 8, md: 12, lg: 16, xl: 28, full: 9999 };
export const M3_ELEVATION = { level0: 0, level1: 1, level2: 3, level3: 6, level4: 8, level5: 12 };
