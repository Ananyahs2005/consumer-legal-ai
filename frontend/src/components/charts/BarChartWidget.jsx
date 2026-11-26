import './chartSetup';
import { Bar } from 'react-chartjs-2';
import { baseChartOptions, paletteSlice } from './chartTheme';

/**
 * @param {string[]} labels
 * @param {number[]} values
 */
export default function BarChartWidget({ labels, values, label, options }) {
  const chartData = {
    labels,
    datasets: [
      {
        label,
        data: values,
        backgroundColor: paletteSlice(labels.length),
        borderRadius: 4,
        maxBarThickness: 40,
      },
    ],
  };

  return (
    <Bar
      data={chartData}
      options={baseChartOptions({
        plugins: { legend: { display: false } },
        scales: { y: { beginAtZero: true, ticks: { precision: 0 } } },
        ...options,
      })}
    />
  );
}
