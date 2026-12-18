'use strict';
// METR, 20 Nov 2026, Figure 10, combined TH1.1 and TH2, 50% success.
// https://metr.org/assets/images/q4-2026-capability-update/cad6b5d98261f80c.json
// Use METR's fitted trend endpoints, not the highest individual model score.
const benchmark = {
  from: '2024-05-13', fromMinutes: 8.08965,
  to: '2026-09-03', toMinutes: 1643.2,
  limitMinutes: 12000,
  // Release dates and horizon estimates in human minutes, frontier models only.
  observations: [
    ['2024-05-13',7.11244], ['2024-12-05',35.2501], ['2025-08-07',180.559],
    ['2025-11-24',275.373], ['2026-02-05',384.048], ['2026-04-16',502.97],
    ['2026-04-23',664.343], ['2026-05-28',710.613], ['2026-06-09',934.74],
    ['2026-07-24',1194.81], ['2026-09-01',1812.89], ['2026-09-03',2416.33]
  ]
};

function project(data) {
  const start = Date.parse(data.from);
  const end = Date.parse(data.to);
  const interval = (end - start) / Math.log2(data.toMinutes / data.fromMinutes);
  const target = end + interval * Math.log2(data.limitMinutes / data.toMinutes);
  if (!(end > start && data.fromMinutes > 0 && data.toMinutes > data.fromMinutes &&
        data.limitMinutes > data.toMinutes && Number.isFinite(target))) {
    throw new Error('Review the benchmark before projecting another milestone');
  }
  return {start, end, interval, target};
}

function countdown(target, now) {
  const left = Math.max(0, Math.ceil((target - now) / 1000));
  return [Math.floor(left / 86400), Math.floor(left / 3600) % 24, Math.floor(left / 60) % 60, left % 60]
    .map(value => String(value).padStart(2, '0'));
}

if (typeof module !== 'undefined') module.exports = {benchmark, project, countdown};
