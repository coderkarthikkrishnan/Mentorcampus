export type AppRoute =
  | 'home'
  | 'directory'
  | 'mentor-profile'
  | 'student-onboarding'
  | 'mentor-onboarding'
  | 'signin'
  | 'student-dashboard'
  | 'admin';

export interface TrackBadgeStyle {
  bg: string;
  text: string;
  border: string;
  label: string;
}

export function getTrackBadgeStyle(track: string): TrackBadgeStyle {
  const key = (track || '').toLowerCase();
  if (key.includes('ai')) {
    return {
      bg: 'bg-brand-blue-tint',
      text: 'text-brand-blue',
      border: 'border-brand-blue/20',
      label: 'Artificial Intelligence',
    };
  }
  if (key.includes('hr')) {
    return {
      bg: 'bg-[#090D12]/[0.06]',
      text: 'text-[#090D12]',
      border: 'border-[#090D12]/15',
      label: 'Human Resources',
    };
  }
  if (key.includes('entrepreneur') || key.includes('founder') || key.includes('startup')) {
    return {
      bg: 'bg-[#090D12]',
      text: 'text-white',
      border: 'border-[#090D12]',
      label: 'Founders & Startups',
    };
  }
  if (key.includes('gov') || key.includes('policy') || key.includes('angel')) {
    return {
      bg: 'bg-brand-blue-tint',
      text: 'text-brand-blue',
      border: 'border-brand-blue/20',
      label: 'Gov & Policy',
    };
  }
  if (key.includes('cyber') || key.includes('iot')) {
    return {
      bg: 'bg-[#090D12]/[0.06]',
      text: 'text-[#090D12]',
      border: 'border-[#090D12]/15',
      label: 'IoT & Cybersecurity',
    };
  }
  return {
    bg: 'bg-light-surface-container-low',
    text: 'text-light-on-surface-variant',
    border: 'border-light-outline-variant',
    label: track || 'Industry Track',
  };
}

export function formatMentorShortRole(role: string): string {
  return role.replace(/,/g, ' ·');
}

export const TRACK_FILTERS = [
  { id: 'all', label: 'All Tracks' },
  { id: 'ai', label: 'Artificial Intelligence' },
  { id: 'hr', label: 'Human Resources' },
  { id: 'entrepreneur', label: 'Founders & Startups' },
  { id: 'gov', label: 'Gov & Policy' },
  { id: 'cyber', label: 'IoT & Cybersecurity' },
] as const;

export const PARTNER_COMPANIES = [
  'Ford Motor Company',
  'Verizon',
  'Capgemini',
  'Deloitte',
  'PayPal',
  'Flipkart',
  'IBM',
  'TCS',
  'Infosys',
  'Wipro',
  'Accenture',
  'HCLTech',
  'AstraZeneca',
  'ADP',
  'StartupTN',
  'ELCOT',
  'Aptahire',
  'Unitive Technologies',
  'BookWater',
  'NielsenIQ',
  'Fractal',
  'EXL',
  'UPS',
  'UST',
  'Vendasta',
  'WPP Production',
];
