import { ASSET_PATHS } from './assets';

export interface CertificateEntry {
  id: string;
  title: string;
  issuer: string;
  date: string;
  imageSrc: string;
  imageAlt: string;
  isPlaceholder: boolean;
}

export const CERTIFICATES: readonly CertificateEntry[] = [
  {
    id: 'promptwars-excellence-2026',
    title: 'Certificate of Excellence — Winner',
    issuer: 'PromptWars × Work Wizards Innovations · Google for Developers',
    date: '18-08-2026',
    imageSrc: ASSET_PATHS.certificates.promptWars,
    imageAlt: 'Certificate of Excellence awarded to Irfan Sayyad as Winner at PromptWars x Work Wizards Innovations',
    isPlaceholder: false,
  },
  {
    id: 'ai-hackathon-xfactor-2026',
    title: 'Certificate of Completion — AI Hackathon 2026',
    issuer: 'X-Factor · ID: XFC-71727958',
    date: '20–21 July 2026',
    imageSrc: ASSET_PATHS.certificates.xFactor,
    imageAlt: 'Certificate of Completion awarded to Sayyad Irfan for AI Hackathon 2026 by X-Factor',
    isPlaceholder: false,
  },
] as const;
