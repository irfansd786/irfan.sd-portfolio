import { ASSET_PATHS } from './assets';

export interface AchievementEntry {
  id: string;
  index: string;
  badge: string;
  title: string;
  description?: string;
  highlighted?: boolean;
  imageSrc?: string;
  imageAlt?: string;
}

export const ACHIEVEMENTS: readonly AchievementEntry[] = [
  {
    id: 'promptwars-2026',
    index: '01',
    badge: 'WINNER',
    title: 'Winner — PromptWars × Work Wizards Innovations, 2026',
    description:
      'Recognized for innovation by building and deploying a functional AI prototype using Google Antigravity within a single day.',
    highlighted: true,
    imageSrc: ASSET_PATHS.awards.promptWarsTrophy,
    imageAlt: 'PromptWars × WWI Hackathon 2026 Winner crystal star trophy',
  },
  {
    id: 'ai-hackathon-xfactor-2026',
    index: '02',
    badge: 'PARTICIPANT',
    title: 'Participant — AI Hackathon 2026 – X-Factor',
    description:
      'Participated in developing and deploying an AI-powered project using modern AI-assisted development platforms.',
    highlighted: false,
    imageSrc: ASSET_PATHS.awards.goldTrophy,
    imageAlt: 'Gold cup award trophy',
  },
  {
    id: 'future-founder-rtih',
    index: '03',
    badge: 'SHORTLISTED',
    title: 'Shortlisted — Future Founder, RTIH.',
    highlighted: false,
  },
] as const;
