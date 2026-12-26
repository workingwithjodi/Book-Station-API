import { createContext, useContext, useMemo } from 'react';
import { createStyles } from './styles';

// Identitas Book Station: ungu terong (sampul kain), kuning kunyit (pita pembatas), kertas
const frame = {
  frame: '#2B1B4A', frameText: '#F7F3FF', frameMuted: '#B9ABD8', frameSoft: '#3D2A66',
  ribbon: '#F2A93B', ribbonText: '#2B1B4A',
};

export const THEMES = {
  terang: {
    ...frame, name: 'terang', bg: '#F4F2F8', card: '#FFFFFF', text: '#231A38', muted: '#6B6182',
    accent: '#5B37A6', onAccent: '#FFFFFF', accentSoft: '#EAE3F8', icon: '#6B6182', gold: '#C77F0A',
    danger: '#B52F55', divider: '#DED8EB', input: '#FFFFFF', overlay: 'rgba(24,14,44,0.5)',
  },
  gelap: {
    ...frame, frame: '#1D1233', frameSoft: '#332357', name: 'gelap', bg: '#130E20', card: '#1E1730',
    text: '#ECE8F6', muted: '#A79DBF', accent: '#B39AF0', onAccent: '#1D1233', accentSoft: '#32254F',
    icon: '#A79DBF', gold: '#F2A93B', danger: '#F07C9B', divider: '#342A4E', input: '#181128',
    overlay: 'rgba(0,0,0,0.65)',
  },
};

// Nama font harus sama dengan yang dimuat di App.js
export const FONT = {
  body: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semi: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  title: 'Literata_600SemiBold',
  titleBold: 'Literata_700Bold',
};

// Lebar minimum untuk sidebar penuh; di bawah ini sidebar jadi rel ikon
export const WIDE = 860;

export const ThemeContext = createContext(THEMES.terang);
export const useTheme = () => useContext(ThemeContext);
export function useStyles() {
  const t = useTheme();
  return useMemo(() => createStyles(t), [t]);
}
