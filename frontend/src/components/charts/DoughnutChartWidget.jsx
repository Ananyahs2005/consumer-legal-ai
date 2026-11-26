import './chartSetup';
import { Doughnut } from 'react-chartjs-2';
import { baseChartOptions, paletteSlice } from './chartTheme';

/**
 * @param {string[]} labels
 * @param {number[]} values
 */
export default function DoughnutChartWidget({ labels, values, options }) {
  const chartData = {
    labels,
    datasets: [
      {
        data: values,
        backgroundColor: paletteSlice(labels.length),
        borderWidth: 1,
        borderColor: '#FFFFFF',
      },
    ],
  };

  return (
    <Doughnut
      data={chartData}
      options={baseChartOptions({ cutout: '65%', ...options })}
    />
  );
}
