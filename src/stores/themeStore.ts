import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import { THEMES, ThemeId, ThemeMode, M3Colors } from '../theme/themes';

const STORAGE_KEY_THEME = 'mastery_theme';
const STORAGE_KEY_MODE = 'mastery_theme_mode';

function getColors(id: ThemeId, mode: ThemeMode): M3Colors {
  const palette = THEMES[id];
  return mode === 'dark' ? palette.dark : palette.light;
}

interface ThemeState {
  themeId: ThemeId;
  mode: ThemeMode;
  colors: M3Colors;
  loaded: boolean;
  loadTheme: () => Promise<void>;
  setTheme: (id: ThemeId) => Promise<void>;
  setMode: (mode: ThemeMode) => Promise<void>;
}

export const useThemeStore = create<ThemeState>((set) => ({
  themeId: 'midnight',
  mode: 'dark',
  colors: THEMES.midnight.dark,
  loaded: false,
  loadTheme: async () => {
    try {
      const savedTheme = await SecureStore.getItemAsync(STORAGE_KEY_THEME);
      const savedMode = await SecureStore.getItemAsync(STORAGE_KEY_MODE);
      const id = (savedTheme as ThemeId) || 'midnight';
      const mode = (savedMode as ThemeMode) || 'dark';
      set({ themeId: id, mode, colors: getColors(id, mode), loaded: true });
    } catch {
      set({ loaded: true });
    }
  },
  setTheme: async (id: ThemeId) => {
    await SecureStore.setItemAsync(STORAGE_KEY_THEME, id);
    const state = useThemeStore.getState();
    set({ themeId: id, colors: getColors(id, state.mode) });
  },
  setMode: async (mode: ThemeMode) => {
    await SecureStore.setItemAsync(STORAGE_KEY_MODE, mode);
    const state = useThemeStore.getState();
    set({ mode, colors: getColors(state.themeId, mode) });
  },
}));
