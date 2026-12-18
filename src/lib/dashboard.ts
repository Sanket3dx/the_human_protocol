import obsolescence from '../data/dashboards/obsolescence.json';
import anomalies from '../data/dashboards/anomalies.json';
import powerWealth from '../data/dashboards/power-wealth.json';
import forceAutonomy from '../data/dashboards/force-autonomy.json';
import { sourceById } from './catalog';

export type DashboardSection = 'professions' | 'anomalies' | 'power-and-wealth' | 'force-and-autonomy';
export type DashboardMetric = { label: string; value: string; detail: string; scope: string; sourceIds: string[] };
export type DashboardChartItem = { label: string; value: number; display: string; note?: string };
export type DashboardChart = { title: string; subtitle: string; valueLabel: string; note: string; sourceIds: string[]; items: DashboardChartItem[] };
export type DashboardTable = { title: string; columns: string[]; rows: string[][] };
export type DashboardDataset = { section: DashboardSection; title: string; description: string; updatedAt: string; status: string; metrics: DashboardMetric[]; charts?: DashboardChart[]; tables?: DashboardTable[] };

const datasets: Record<DashboardSection, DashboardDataset> = {
  professions: obsolescence as DashboardDataset,
  anomalies: anomalies as DashboardDataset,
  'power-and-wealth': powerWealth as DashboardDataset,
  'force-and-autonomy': forceAutonomy as DashboardDataset,
};

export function getDashboard(section: DashboardSection) {
  const dataset = datasets[section];
  for (const metric of dataset.metrics) for (const id of metric.sourceIds) sourceById(id);
  for (const chart of dataset.charts ?? []) for (const id of chart.sourceIds) sourceById(id);
  return dataset;
}

export function dashboardSources(dataset: DashboardDataset) {
  const ids = [...dataset.metrics.flatMap(metric => metric.sourceIds), ...(dataset.charts ?? []).flatMap(chart => chart.sourceIds)];
  return [...new Set(ids)].map(sourceById);
}
