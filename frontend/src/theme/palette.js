/**
 * Color tokens for the application theme.
 * A deep indigo/navy primary conveys legal/professional trust;
 * a muted teal secondary is used sparingly for positive/active states.
 */
export const lightPalette = {
  mode: 'light',
  primary: {
    main: '#1E2A5A',
    light: '#3D4A80',
    dark: '#131C3D',
    contrastText: '#FFFFFF',
  },
  secondary: {
    main: '#0F766E',
    light: '#3B948D',
    dark: '#0A524C',
    contrastText: '#FFFFFF',
  },
  error: {
    main: '#B3261E',
  },
  warning: {
    main: '#B45309',
  },
  success: {
    main: '#166534',
  },
  info: {
    main: '#1D6FA5',
  },
  background: {
    default: '#F5F6FA',
    paper: '#FFFFFF',
  },
  text: {
    primary: '#1A1D29',
    secondary: '#5B5F73',
  },
  divider: '#E2E4EC',
};

/** Dark-mode counterpart, used when the user's Settings > Theme preference is "Dark". */
export const darkPalette = {
  mode: 'dark',
  primary: {
    main: '#5B6BB8',
    light: '#7C8AD0',
    dark: '#3D4A80',
    contrastText: '#0B0D17',
  },
  secondary: {
    main: '#3FBBAF',
    light: '#63CFC4',
    dark: '#0F766E',
    contrastText: '#0B0D17',
  },
  error: {
    main: '#E5675F',
  },
  warning: {
    main: '#E0A03C',
  },
  success: {
    main: '#4CAF7D',
  },
  info: {
    main: '#5DA3D9',
  },
  background: {
    default: '#12141F',
    paper: '#1A1D2B',
  },
  text: {
    primary: '#F2F3F8',
    secondary: '#A7ABC2',
  },
  divider: '#2B2F42',
};

/** Kept for backwards compatibility with any code importing the old static export. */
export const palette = lightPalette;
