import './chartSetup';
import { Bar } from 'react-chartjs-2';
import { baseChartOptions, paletteSlice } from './chartTheme';

/**
 * Horizontal bar chart — best for ranked category lists (e.g. top
 * companies by complaint count) where labels are long.
 * @param {string[]} labels
 * @param {number[]} values
 */
export default function HorizontalBarChartWidget({ labels, values, label, options }) {
  const chartData = {
    labels,
    datasets: [
      {
        label,
        data: values,
        backgroundColor: paletteSlice(labels.length),
        borderRadius: 4,
        maxBarThickness: 28,
      },
    ],
  };

  return (
    <Bar
      data={chartData}
      options={baseChartOptions({
        indexAxis: 'y',
        plugins: { legend: { display: false } },
        scales: { x: { beginAtZero: true, ticks: { precision: 0 } } },
        ...options,
      })}
    />
  );
}
