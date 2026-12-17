export const sections = {
  transmissions: { label: 'Transmissions', description: 'Research, reporting and independent analysis of AI and its consequences.', image: '/images/transmissions-hero.webp', empty: 'No intelligence briefings have been approved for publication.' },
  professions: { label: 'Obsolescence Index', description: 'Explore how AI affects work, task exposure, employment and the skills people can develop. Exposure is not a prediction of job loss.', image: '/images/command-center-hero.webp', empty: 'No profession profiles have been approved for publication.' },
  anomalies: { label: 'Anomaly Archives', description: 'Evidence-backed records of unexpected machine behavior, with the context and limitations behind each observation.', image: '/images/anomaly-archives-hero.webp', empty: 'No anomaly case files have been approved for publication.' },
  'power-and-wealth': { label: 'Power & Wealth', description: 'Who controls AI, who benefits, and how could automation reshape economic power?', image: '/images/manifesto-hero.webp', empty: 'No economic analyses have been approved for publication.' },
} as const;
export type Section = keyof typeof sections;
export const sectionKeys = Object.keys(sections) as Section[];
