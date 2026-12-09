import { ASSET_PATHS } from './assets';

export interface ProjectEntry {
  id: string;
  index: string;
  name: string;
  shortName: string;
  description: string;
  focusAreas: readonly string[];
  techStack: readonly string[];
  image: {
    src: string;
    alt: string;
    isPlaceholder: boolean;
  };
  /** Set liveUrl / githubUrl when confirmed; leave null to avoid fake links. */
  liveUrl: string | null;
  githubUrl: string | null;
  isConfigurableNote?: string;
}

export const PROJECTS: readonly ProjectEntry[] = [
  {
    id: 'unlimited-choice',
    index: '01',
    name: 'UNLIMITED choice — Wear More • Choose Better',
    shortName: 'UNLIMITED CHOICE',
    description:
      "A men's fashion and streetwear e-commerce platform focused on delivering a modern online shopping experience.",
    focusAreas: [
      "Men's fashion",
      'Product catalog',
      'Shopping experience',
      'E-commerce management',
      'Admin functionality',
    ],
    techStack: ['React.js', 'Tailwind CSS', 'Node.js', 'Express.js', 'SQLite / Firebase'],
    image: {
      src: ASSET_PATHS.projects.unlimitedChoice,
      alt: "UNLIMITED choice men's fashion and streetwear storefront",
      isPlaceholder: false,
    },
    liveUrl: 'https://unlimited-choice-customer.vercel.app/',
    githubUrl: 'https://github.com/irfansd786/-UNLIMITED-choice-e-commerences-',
  },
  {
    id: 'medscan',
    index: '02',
    name: 'MediScan AI — Smarter Scans. Safer Medicines.',
    shortName: 'MEDSCAN',
    description:
      'An AI-powered medical scanning and medicine intelligence platform for smart OCR extraction, shelf-life checks, and safer health workflows.',
    focusAreas: [
      'Smart packaging OCR',
      'Shelf-life & expiry alerts',
      'Active composition verification',
      'AI medicine assistant',
    ],
    techStack: ['React.js', 'Python', 'FastAPI', 'OpenAI / Gemini API', 'Tailwind CSS'],
    image: {
      src: ASSET_PATHS.projects.medScan,
      alt: 'MediScan AI medicine intelligence dashboard',
      isPlaceholder: false,
    },
    liveUrl: 'https://med-scan-kappa.vercel.app/dashboard',
    githubUrl: 'https://github.com/irfansd786/med-scan',
  },
  {
    id: 'nickel-fashion',
    index: '03',
    name: 'Nikhil Fashions',
    shortName: 'NIKHIL FASHIONS',
    description:
      "A luxury men's fashion, footwear, and accessories storefront built for refined editorial product presentation.",
    focusAreas: [
      'Digital brand presentation',
      'Editorial catalog experience',
      'Responsive storefront UI',
    ],
    techStack: ['React.js', 'TypeScript', 'Tailwind CSS', 'UI/UX Design'],
    image: {
      src: ASSET_PATHS.projects.nickelFashion,
      alt: 'Nikhil Fashions luxury collection storefront',
      isPlaceholder: false,
    },
    liveUrl: 'https://nickel-fas.vercel.app/',
    githubUrl: 'https://github.com/irfansd786/nickel-fas',
  },
  {
    id: 'inventell',
    index: '04',
    name: 'Inventell – Intelligent Retail Analytics System',
    shortName: 'INVENTELL',
    description:
      'An intelligent retail analytics platform designed to help retailers monitor inventory, understand sales performance, and improve store operations using AI-powered insights.',
    focusAreas: [
      'Retail inventory intelligence',
      'Sales analytics',
      'Stock monitoring',
      'AI-powered insights',
      'Computer vision integration',
    ],
    techStack: ['React.js', 'TypeScript', 'FastAPI', 'Python', 'Recharts', 'AI / Vision'],
    image: {
      src: ASSET_PATHS.projects.inventell,
      alt: 'Inventell Intelligent Retail Analytics System dashboard',
      isPlaceholder: false,
    },
    liveUrl: 'https://inventell-rth.vercel.app/login',
    githubUrl: 'https://github.com/irfansd786/inventell-frontned--RTH',
  },
  {
    id: 'cycloneshield-ai',
    index: '05',
    name: 'CycloneShield AI',
    shortName: 'CYCLONESHIELD AI',
    description:
      'An AI-powered disaster intelligence platform focused on cyclone risk awareness, visualization, and disaster preparedness.',
    focusAreas: [
      'Risk visualization',
      'Disaster intelligence',
      'AI-powered assistance',
      'Infrastructure awareness',
      'Alerts and action planning',
    ],
    techStack: ['React.js', 'MapLibre GL', 'Google Gemini API', 'FastAPI', 'Tailwind CSS'],
    image: {
      src: ASSET_PATHS.projects.cycloneShield,
      alt: 'CycloneShield AI live cyclone telemetry and risk map dashboard',
      isPlaceholder: false,
    },
    liveUrl: 'https://cycloneshiedai.vercel.app/dashboard',
    githubUrl: null,
  },
] as const;
