import { useColorScheme } from 'react-native';

/** Desert Gold: warm sand, rich gold and deep midnight blue. */
export const palette = {
  gold: '#C9A03F',
  goldLight: '#F0CF78',
  goldDeep: '#9C7622',
  midnight: '#0F1B3D',
  midnight2: '#16244B',
  sand: '#EFE2C6',
  cream: '#FBF5E8',
  leaf: '#7C8F4A',
  leafLight: '#8FA358',
  stem: '#6F8440',
  soil: '#6B4A22',
  danger: '#B3412E',
};

export interface Theme {
  dark: boolean;
  bg: string;
  card: string;
  ink: string;
  muted: string;
  line: string;
  accent: string;
  accentText: string;
  pattern: string;
  pot: string;
  input: string;
}

const light: Theme = {
  dark: false,
  bg: palette.sand,
  card: palette.cream,
  ink: '#101B3A',
  muted: '#5D6178',
  line: '#D9C49A',
  accent: palette.goldDeep,
  accentText: '#101B3A',
  pattern: 'rgba(201,160,63,0.24)',
  pot: palette.midnight,
  input: '#F4EAD4',
};

const dark: Theme = {
  dark: true,
  bg: '#0C1631',
  card: palette.midnight2,
  ink: '#F3E6C8',
  muted: '#B9B29B',
  line: '#2A3A66',
  accent: '#E2BF68',
  accentText: '#101B3A',
  pattern: 'rgba(201,160,63,0.14)',
  pot: '#2A3F7E',
  input: '#0F1B3D',
};

export function useTheme(): Theme {
  return useColorScheme() === 'dark' ? dark : light;
}

export const fonts = {
  display: 'Marcellus',
  body: 'Jost',
  medium: 'JostMedium',
  semibold: 'JostSemiBold',
};
