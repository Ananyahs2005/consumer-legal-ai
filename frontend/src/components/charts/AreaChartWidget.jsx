import './chartSetup';
import { Line } from 'react-chartjs-2';
import { baseChartOptions, paletteColor, withAlpha } from './chartTheme';

/**
 * A filled line chart — same shape as LineChartWidget but always
 * renders with a colored fill under the line, used for trend/volume
 * visualizations (e.g. complaint activity over time).
 * @param {string[]} labels
 * @param {number[]} values
 */
export default function AreaChartWidget({ labels, values, label, colorIndex = 0, options }) {
  const color = paletteColor(colorIndex);
  const chartData = {
    labels,
    datasets: [
      {
        label,
        data: values,
        borderColor: color,
        backgroundColor: withAlpha(color, 0.25),
        fill: true,
        tension: 0.35,
        pointRadius: 2,
        pointHoverRadius: 5,
      },
    ],
  };

  return (
    <Line
      data={chartData}
      options={baseChartOptions({
        plugins: { legend: { display: false } },
        scales: { y: { beginAtZero: true, ticks: { precision: 0 } } },
        ...options,
      })}
    />
  );
}
