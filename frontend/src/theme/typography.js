/**
 * Typography scale for the application theme.
 * Uses the system/Inter font stack for a clean, professional look
 * without requiring an external font-loading step.
 */
export const typography = {
  fontFamily: [
    'Inter',
    '-apple-system',
    'BlinkMacSystemFont',
    '"Segoe UI"',
    'Roboto',
    'Helvetica',
    'Arial',
    'sans-serif',
  ].join(','),
  h1: { fontWeight: 700, fontSize: '2.5rem', letterSpacing: '-0.02em' },
  h2: { fontWeight: 700, fontSize: '2rem', letterSpacing: '-0.01em' },
  h3: { fontWeight: 600, fontSize: '1.625rem' },
  h4: { fontWeight: 600, fontSize: '1.375rem' },
  h5: { fontWeight: 600, fontSize: '1.125rem' },
  h6: { fontWeight: 600, fontSize: '1rem' },
  subtitle1: { fontWeight: 500 },
  body1: { fontSize: '0.9375rem' },
  body2: { fontSize: '0.875rem' },
  button: { fontWeight: 600, textTransform: 'none' },
};
