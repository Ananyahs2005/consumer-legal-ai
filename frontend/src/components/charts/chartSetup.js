import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';

/**
 * Registers every Chart.js element/plugin this app's chart widgets
 * use. Importing this module (even just for its side effect) is
 * required before rendering any react-chartjs-2 component — each
 * chart widget file does `import './chartSetup'` at the top so
 * registration only ever needs to happen once per app load.
 */
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default ChartJS;
