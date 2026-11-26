/**
 * Categorical color palette for charts, drawn from the app's theme
 * tones (primary indigo, secondary teal, plus supporting hues) so
 * charts feel native to the rest of the UI rather than using
 * Chart.js's defaults. Used cyclically for however many categories a
 * given chart needs.
 */
export const CHART_PALETTE = [
  '#1E2A5A', // primary
  '#0F766E', // secondary
  '#B45309', // warning
  '#1D6FA5', // info
  '#B3261E', // error
  '#166534', // success
  '#6D4AAE', // violet
  '#C2410C', // orange
  '#0891B2', // cyan
  '#9D174D', // pink
];

export function paletteColor(index) {
  return CHART_PALETTE[index % CHART_PALETTE.length];
}

export function paletteSlice(count) {
  return Array.from({ length: count }, (_, i) => paletteColor(i));
}

/** Hex -> "rgba(r,g,b,alpha)" for translucent fills (area charts, hover states). */
export function withAlpha(hex, alpha) {
  const parsed = hex.replace('#', '');
  const r = parseInt(parsed.substring(0, 2), 16);
  const g = parseInt(parsed.substring(2, 4), 16);
  const b = parseInt(parsed.substring(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/** Base options shared by every chart in the app: responsive sizing and consistent legend/tooltip styling. */
export function baseChartOptions(overrides = {}) {
  return {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: { boxWidth: 12, padding: 16, font: { size: 12 } },
      },
      tooltip: {
        backgroundColor: '#1A1D29',
        titleFont: { size: 12, weight: 600 },
        bodyFont: { size: 12 },
        padding: 10,
        cornerRadius: 6,
      },
    },
    ...overrides,
  };
}
