export interface M3Colors {
  primary: string;
  onPrimary: string;
  primaryContainer: string;
  onPrimaryContainer: string;
  secondary: string;
  onSecondary: string;
  secondaryContainer: string;
  onSecondaryContainer: string;
  tertiary: string;
  onTertiary: string;
  tertiaryContainer: string;
  onTertiaryContainer: string;
  error: string;
  onError: string;
  errorContainer: string;
  onErrorContainer: string;
  background: string;
  onBackground: string;
  surface: string;
  onSurface: string;
  surfaceVariant: string;
  onSurfaceVariant: string;
  outline: string;
  outlineVariant: string;
  shadow: string;
  scrim: string;
  inverseSurface: string;
  inverseOnSurface: string;
  inversePrimary: string;
  success: string;
  warning: string;
}

export interface ThemePalette {
  name: string;
  label: string;
  dark: M3Colors;
  light: M3Colors;
}

export type ThemeId = 'midnight' | 'ocean' | 'forest' | 'sunset' | 'lavender' | 'mono';
export type ThemeMode = 'dark' | 'light';

const commonDark = {
  scrim: '#000000',
  shadow: '#000000',
  inverseSurface: '#E6E1E5',
  inverseOnSurface: '#313033',
  inversePrimary: '#6750A4',
  success: '#4CAF50',
  warning: '#FF9800',
};

const commonLight = {
  scrim: '#000000',
  shadow: '#000000',
  inverseSurface: '#313033',
  inverseOnSurface: '#E6E1E5',
  inversePrimary: '#D0BCFF',
  success: '#2E7D32',
  warning: '#E65100',
};

export const THEMES: Record<ThemeId, ThemePalette> = {
  midnight: {
    name: 'midnight', label: 'Midnight Violet',
    dark: {
      ...commonDark,
      primary: '#D0BCFF', onPrimary: '#381E72', primaryContainer: '#4F378B', onPrimaryContainer: '#EADDFF',
      secondary: '#CCC2DC', onSecondary: '#332D41', secondaryContainer: '#4A4458', onSecondaryContainer: '#E8DEF8',
      tertiary: '#EFB8C8', onTertiary: '#492532', tertiaryContainer: '#633B48', onTertiaryContainer: '#FFD8E4',
      error: '#F2B8B5', onError: '#601410', errorContainer: '#8C1D18', onErrorContainer: '#F9DEDC',
      background: '#1C1B1F', onBackground: '#E6E1E5', surface: '#1C1B1F', onSurface: '#E6E1E5',
      surfaceVariant: '#49454F', onSurfaceVariant: '#CAC4D0', outline: '#938F99', outlineVariant: '#49454F',
    },
    light: {
      ...commonLight,
      primary: '#6750A4', onPrimary: '#FFFFFF', primaryContainer: '#EADDFF', onPrimaryContainer: '#21005D',
      secondary: '#625B71', onSecondary: '#FFFFFF', secondaryContainer: '#E8DEF8', onSecondaryContainer: '#1D192B',
      tertiary: '#7D5260', onTertiary: '#FFFFFF', tertiaryContainer: '#FFD8E4', onTertiaryContainer: '#31111D',
      error: '#B3261E', onError: '#FFFFFF', errorContainer: '#F9DEDC', onErrorContainer: '#410E0B',
      background: '#FFFBFE', onBackground: '#1C1B1F', surface: '#FFFBFE', onSurface: '#1C1B1F',
      surfaceVariant: '#E7E0EC', onSurfaceVariant: '#49454F', outline: '#79747E', outlineVariant: '#CAC4D0',
    },
  },
  ocean: {
    name: 'ocean', label: 'Ocean Teal',
    dark: {
      ...commonDark,
      primary: '#80D8FF', onPrimary: '#003549', primaryContainer: '#004D6A', onPrimaryContainer: '#B3E5FF',
      secondary: '#B0C4DE', onSecondary: '#1A2C3E', secondaryContainer: '#2A3F54', onSecondaryContainer: '#D0E0F0',
      tertiary: '#A5D6A7', onTertiary: '#003315', tertiaryContainer: '#1B5E20', onTertiaryContainer: '#C8E6C9',
      error: '#EF9A9A', onError: '#5F2120', errorContainer: '#8B3A3A', onErrorContainer: '#FFCDD2',
      background: '#0D1B2A', onBackground: '#E0E6ED', surface: '#0D1B2A', onSurface: '#E0E6ED',
      surfaceVariant: '#1F2E42', onSurfaceVariant: '#B8C5D6', outline: '#7A8BA0', outlineVariant: '#2A3F54',
    },
    light: {
      ...commonLight,
      primary: '#006B8A', onPrimary: '#FFFFFF', primaryContainer: '#B3E5FF', onPrimaryContainer: '#001F2D',
      secondary: '#4D5E70', onSecondary: '#FFFFFF', secondaryContainer: '#D0E0F0', onSecondaryContainer: '#091C2C',
      tertiary: '#2E7D32', onTertiary: '#FFFFFF', tertiaryContainer: '#C8E6C9', onTertiaryContainer: '#003315',
      error: '#B3261E', onError: '#FFFFFF', errorContainer: '#F9DEDC', onErrorContainer: '#410E0B',
      background: '#F4FAFF', onBackground: '#0D1B2A', surface: '#F4FAFF', onSurface: '#0D1B2A',
      surfaceVariant: '#DCE3EC', onSurfaceVariant: '#1F2E42', outline: '#6B7A8D', outlineVariant: '#C2CDDA',
    },
  },
  forest: {
    name: 'forest', label: 'Forest Green',
    dark: {
      ...commonDark,
      primary: '#A5D6A7', onPrimary: '#003315', primaryContainer: '#1B5E20', onPrimaryContainer: '#C8E6C9',
      secondary: '#B4C7B4', onSecondary: '#1B3323', secondaryContainer: '#2D4A37', onSecondaryContainer: '#D4E3D4',
      tertiary: '#FFE082', onTertiary: '#3E2E00', tertiaryContainer: '#5A4300', onTertiaryContainer: '#FFE8A0',
      error: '#EF9A9A', onError: '#5F2120', errorContainer: '#8B3A3A', onErrorContainer: '#FFCDD2',
      background: '#0F1B12', onBackground: '#DCE8DC', surface: '#0F1B12', onSurface: '#DCE8DC',
      surfaceVariant: '#1E2E22', onSurfaceVariant: '#B8CCB8', outline: '#7A9A7A', outlineVariant: '#2E4A37',
    },
    light: {
      ...commonLight,
      primary: '#2E7D32', onPrimary: '#FFFFFF', primaryContainer: '#C8E6C9', onPrimaryContainer: '#003315',
      secondary: '#4F6B4F', onSecondary: '#FFFFFF', secondaryContainer: '#D4E3D4', onSecondaryContainer: '#1B3323',
      tertiary: '#8D6E00', onTertiary: '#FFFFFF', tertiaryContainer: '#FFE8A0', onTertiaryContainer: '#2E1D00',
      error: '#B3261E', onError: '#FFFFFF', errorContainer: '#F9DEDC', onErrorContainer: '#410E0B',
      background: '#F2F9F2', onBackground: '#0F1B12', surface: '#F2F9F2', onSurface: '#0F1B12',
      surfaceVariant: '#DDE8DD', onSurfaceVariant: '#1E2E22', outline: '#6B8A6B', outlineVariant: '#C2D7C2',
    },
  },
  sunset: {
    name: 'sunset', label: 'Sunset Orange',
    dark: {
      ...commonDark,
      primary: '#FFAB91', onPrimary: '#4E1A00', primaryContainer: '#6E2C00', onPrimaryContainer: '#FFCCBC',
      secondary: '#F8BBD0', onSecondary: '#3E1724', secondaryContainer: '#5A2D3D', onSecondaryContainer: '#FCE4EC',
      tertiary: '#FFE082', onTertiary: '#3E2E00', tertiaryContainer: '#5A4300', onTertiaryContainer: '#FFE8A0',
      error: '#EF9A9A', onError: '#5F2120', errorContainer: '#8B3A3A', onErrorContainer: '#FFCDD2',
      background: '#1F1816', onBackground: '#E8E2E0', surface: '#1F1816', onSurface: '#E8E2E0',
      surfaceVariant: '#352C28', onSurfaceVariant: '#CDC2BE', outline: '#9A8C87', outlineVariant: '#352C28',
    },
    light: {
      ...commonLight,
      primary: '#B84A00', onPrimary: '#FFFFFF', primaryContainer: '#FFCCBC', onPrimaryContainer: '#3D1300',
      secondary: '#8C4A5C', onSecondary: '#FFFFFF', secondaryContainer: '#FCE4EC', onSecondaryContainer: '#31101B',
      tertiary: '#8D6E00', onTertiary: '#FFFFFF', tertiaryContainer: '#FFE8A0', onTertiaryContainer: '#2E1D00',
      error: '#B3261E', onError: '#FFFFFF', errorContainer: '#F9DEDC', onErrorContainer: '#410E0B',
      background: '#FFF8F5', onBackground: '#1F1816', surface: '#FFF8F5', onSurface: '#1F1816',
      surfaceVariant: '#F0E2DC', onSurfaceVariant: '#352C28', outline: '#8D7C76', outlineVariant: '#D6C5BE',
    },
  },
  lavender: {
    name: 'lavender', label: 'Lavender Purple',
    dark: {
      ...commonDark,
      primary: '#CE93D8', onPrimary: '#3A1E47', primaryContainer: '#5C3570', onPrimaryContainer: '#E1BEE7',
      secondary: '#B39DDB', onSecondary: '#2C1D47', secondaryContainer: '#46346B', onSecondaryContainer: '#D1C4E9',
      tertiary: '#80CBC4', onTertiary: '#00332E', tertiaryContainer: '#00695C', onTertiaryContainer: '#B2DFDB',
      error: '#EF9A9A', onError: '#5F2120', errorContainer: '#8B3A3A', onErrorContainer: '#FFCDD2',
      background: '#1A1820', onBackground: '#E4E0E8', surface: '#1A1820', onSurface: '#E4E0E8',
      surfaceVariant: '#2D2938', onSurfaceVariant: '#C6C0D0', outline: '#8E86A0', outlineVariant: '#2D2938',
    },
    light: {
      ...commonLight,
      primary: '#7C4D8B', onPrimary: '#FFFFFF', primaryContainer: '#F3E5F5', onPrimaryContainer: '#2E0B3E',
      secondary: '#67568C', onSecondary: '#FFFFFF', secondaryContainer: '#E8DEF8', onSecondaryContainer: '#1D1238',
      tertiary: '#006B5F', onTertiary: '#FFFFFF', tertiaryContainer: '#B2DFDB', onTertiaryContainer: '#00332E',
      error: '#B3261E', onError: '#FFFFFF', errorContainer: '#F9DEDC', onErrorContainer: '#410E0B',
      background: '#FFF7FE', onBackground: '#1A1820', surface: '#FFF7FE', onSurface: '#1A1820',
      surfaceVariant: '#E8DFEB', onSurfaceVariant: '#2D2938', outline: '#7A7384', outlineVariant: '#CAC2D0',
    },
  },
  mono: {
    name: 'mono', label: 'Monochrome',
    dark: {
      ...commonDark,
      primary: '#D0D0D0', onPrimary: '#303030', primaryContainer: '#505050', onPrimaryContainer: '#E8E8E8',
      secondary: '#B8B8B8', onSecondary: '#282828', secondaryContainer: '#484848', onSecondaryContainer: '#D8D8D8',
      tertiary: '#A8A8A8', onTertiary: '#202020', tertiaryContainer: '#404040', onTertiaryContainer: '#C8C8C8',
      error: '#CF6679', onError: '#361318', errorContainer: '#5C1A24', onErrorContainer: '#F5C6CE',
      background: '#1A1A1A', onBackground: '#E0E0E0', surface: '#1A1A1A', onSurface: '#E0E0E0',
      surfaceVariant: '#333333', onSurfaceVariant: '#C0C0C0', outline: '#888888', outlineVariant: '#404040',
    },
    light: {
      ...commonLight,
      primary: '#505050', onPrimary: '#FFFFFF', primaryContainer: '#E8E8E8', onPrimaryContainer: '#1A1A1A',
      secondary: '#6E6E6E', onSecondary: '#FFFFFF', secondaryContainer: '#D8D8D8', onSecondaryContainer: '#1A1A1A',
      tertiary: '#808080', onTertiary: '#FFFFFF', tertiaryContainer: '#C8C8C8', onTertiaryContainer: '#1A1A1A',
      error: '#B3261E', onError: '#FFFFFF', errorContainer: '#F9DEDC', onErrorContainer: '#410E0B',
      background: '#F5F5F5', onBackground: '#1A1A1A', surface: '#F5F5F5', onSurface: '#1A1A1A',
      surfaceVariant: '#E0E0E0', onSurfaceVariant: '#333333', outline: '#888888', outlineVariant: '#C0C0C0',
    },
  },
};

export const THEME_LIST = Object.values(THEMES).map((t) => ({ id: t.name as ThemeId, label: t.label }));
