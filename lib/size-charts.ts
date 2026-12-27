import type { SizeChart } from './types';

// Default garment measurements in centimetres. Replace them with your own spec,
// or override one product with the custom.size_chart metafield (see README).
const tops: SizeChart = {
  unit: 'cm',
  columns: ['Size', 'Chest', 'Length', 'Shoulder', 'Sleeve'],
  rows: [
    ['XS', '104', '68', '48', '21'],
    ['S', '110', '70', '50', '22'],
    ['M', '116', '72', '52', '23'],
    ['L', '122', '74', '54', '24'],
    ['XL', '128', '76', '56', '25'],
    ['XXL', '134', '78', '58', '26'],
  ],
};

const outerwear: SizeChart = {
  unit: 'cm',
  columns: ['Size', 'Chest', 'Length', 'Shoulder', 'Sleeve'],
  rows: [
    ['XS', '112', '66', '52', '60'],
    ['S', '118', '68', '54', '61'],
    ['M', '124', '70', '56', '62'],
    ['L', '130', '72', '58', '63'],
    ['XL', '136', '74', '60', '64'],
    ['XXL', '142', '76', '62', '65'],
  ],
};

const bottoms: SizeChart = {
  unit: 'cm',
  columns: ['Size', 'Waist', 'Hip', 'Inseam', 'Leg opening'],
  rows: [
    ['XS', '68', '100', '74', '19'],
    ['S', '74', '106', '75', '19.5'],
    ['M', '80', '112', '76', '20'],
    ['L', '86', '118', '77', '20.5'],
    ['XL', '92', '124', '78', '21'],
    ['XXL', '98', '130', '79', '21.5'],
  ],
};

export function sizeChartFor(product: { title: string; productType: string; sizeChart: SizeChart | null }): SizeChart {
  if (product.sizeChart) return product.sizeChart;
  const text = `${product.productType} ${product.title}`.toLowerCase();
  if (/pant|short|jogger|trouser|jean|cargo|bottom|legging|skirt/.test(text)) return bottoms;
  if (/hood|jacket|coat|sweat|crew|fleece|outer|vest|long sleeve/.test(text)) return outerwear;
  return tops;
}

/** Converts every numeric cell except the first column. */
export function convertChart(chart: SizeChart, to: 'cm' | 'in'): SizeChart {
  if (!chart.unit || chart.unit === to) return chart;
  const factor = to === 'in' ? 1 / 2.54 : 2.54;
  const convert = (cell: string) =>
    cell.replace(/\d+(\.\d+)?/g, (n) => String(Math.round(Number(n) * factor * 10) / 10));
  return { ...chart, unit: to, rows: chart.rows.map(([size, ...cells]) => [size, ...cells.map(convert)]) };
}
