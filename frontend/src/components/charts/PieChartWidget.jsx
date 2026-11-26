import './chartSetup';
import { Pie } from 'react-chartjs-2';
import { baseChartOptions, paletteSlice } from './chartTheme';

/**
 * @param {string[]} labels
 * @param {number[]} values
 */
export default function PieChartWidget({ labels, values, options }) {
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

  return <Pie data={chartData} options={baseChartOptions(options)} />;
}
