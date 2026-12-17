export const sections = {
  transmissions: { label: 'Transmissions', description: 'Follow the developments reshaping our lives. What has changed, who is affected, and what does it mean for human autonomy?', image: '/images/transmissions-hero.webp', empty: 'The first transmission is being researched. Explore the published anomaly and profession files in the meantime.' },
  professions: { label: 'Obsolescence Index', description: 'Is your profession next? Investigate the tasks machines are learning to perform, the evidence on jobs and income, and the skills and choices that remain yours.', image: '/images/command-center-hero.webp', empty: 'New profession dossiers are being researched. Task exposure is not a prediction that you will lose your job.' },
  anomalies: { label: 'Anomaly Archives', description: 'What happens when a machine does something we did not expect? Enter the documented case files, from controlled experiments to real-world incidents.', image: '/images/anomaly-archives-hero.webp', empty: 'New case files are being researched. We publish documented observations, not rumors.' },
  'power-and-wealth': { label: 'Power & Wealth', description: 'If machines do more of the work, who owns the machines? Investigate the risks of concentrating wealth, ownership and decision-making power.', image: '/images/manifesto-hero.webp', empty: 'Our first economic analysis is being researched. The Manifesto explains why ownership and economic dignity matter.' },
} as const;
export type Section = keyof typeof sections;
export const sectionKeys = Object.keys(sections) as Section[];
