import './chartSetup';
import { Line } from 'react-chartjs-2';
import { baseChartOptions, paletteColor, withAlpha } from './chartTheme';

/**
 * @param {string[]} labels - x-axis labels.
 * @param {{label: string, data: number[]}[]} datasets - one or more series.
 */
export default function LineChartWidget({ labels, datasets, options }) {
  const chartData = {
    labels,
    datasets: datasets.map((ds, i) => ({
      label: ds.label,
      data: ds.data,
      borderColor: paletteColor(i),
      backgroundColor: withAlpha(paletteColor(i), 0.15),
      tension: 0.35,
      pointRadius: 3,
      pointHoverRadius: 5,
    })),
  };

  return (
    <Line
      data={chartData}
      options={baseChartOptions({
        scales: { y: { beginAtZero: true, ticks: { precision: 0 } } },
        ...options,
      })}
    />
  );
}
