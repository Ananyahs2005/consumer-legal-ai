import { createTheme } from '@mui/material/styles';
import { lightPalette, darkPalette } from './palette';
import { typography } from './typography';

/**
 * Builds the Material UI theme for a given mode ('light' | 'dark').
 * Used by ThemeModeContext so Settings > Theme preference can switch
 * between them at runtime.
 */
export function getTheme(mode = 'light') {
  const activePalette = mode === 'dark' ? darkPalette : lightPalette;

  return createTheme({
    palette: activePalette,
    typography,
    shape: {
      borderRadius: 10,
    },
    breakpoints: {
      values: {
        xs: 0,
        sm: 600,
        md: 900,
        lg: 1200,
        xl: 1536,
      },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            backgroundColor: activePalette.background.default,
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 8,
          },
          containedPrimary: {
            boxShadow: 'none',
            '&:hover': {
              boxShadow: 'none',
            },
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
          },
        },
      },
      MuiAppBar: {
        styleOverrides: {
          root: {
            boxShadow: 'none',
            borderBottom: `1px solid ${activePalette.divider}`,
          },
        },
      },
      MuiDrawer: {
        styleOverrides: {
          paper: {
            borderRight: `1px solid ${activePalette.divider}`,
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            border: `1px solid ${activePalette.divider}`,
          },
        },
      },
    },
  });
}

/** Static light theme — kept for backwards compatibility with any static import. */
export const theme = getTheme('light');

export default theme;
