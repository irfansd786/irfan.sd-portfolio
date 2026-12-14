import { ASSET_PATHS } from './assets';

export interface SocialLinkConfig {
  id: 'github' | 'linkedin' | 'instagram';
  label: string;
  url: string | null;
  placeholderNote?: string;
}

export const PERSONAL_INFO = {
  brandName: 'SD. IRFAN',
  introTagline: 'Developer · Designer · AI Builder',
  footerTagline:
    'Building modern digital experiences at the intersection of full-stack engineering, thoughtful design, and artificial intelligence.',
  heroHeading: 'HI, I AM SD. IRFAN',
  roles: [
    'Full-Stack Developer',
    'UI/UX Designer',
    'AI Developer',
    'Creative Technologist',
  ] as const,
  heroIntro:
    'I build modern digital experiences by combining full-stack engineering, thoughtful design, and artificial intelligence.',
  heroPortrait: {
    src: ASSET_PATHS.portraits.heroAnime,
    alt: 'SD. Irfan anime-style portrait',
    isPlaceholder: false,
    placeholderLabel: '',
  },
  about: {
    heading: 'ABOUT ME',
    paragraphs: [
      "Hello! I'm Irfan, a Computer Science Engineering student specializing in Artificial Intelligence. I'm passionate about building modern web applications, creating intuitive user experiences, and exploring the possibilities of AI.",
      'I enjoy transforming ideas into functional digital products, solving real-world problems, and continuously learning new technologies.',
    ],
    pillars: [
      {
        label: 'Interests',
        value: 'Full-stack product engineering, generative AI systems, interactive 3D web, and editorial UI/UX.',
      },
      {
        label: 'Development Philosophy',
        value: 'Intentional clarity over clutter — clean architecture, accessible interfaces, and purposeful motion.',
      },
      {
        label: 'Technical Approach',
        value: 'Rapid prototyping grounded in strong fundamentals: typed frontends, resilient APIs, and practical AI integration.',
      },
      {
        label: 'Career Direction',
        value: 'Full-Stack Engineering, AI Product Development, and Creative Frontend Engineering.',
      },
    ],
    portrait: {
      src: ASSET_PATHS.portraits.aboutOriginal,
      alt: 'SD. Irfan original portrait in tailored navy suit',
      isPlaceholder: false,
      placeholderLabel: '',
    },
  },
  contact: {
    email: 'irfansd1009@gmail.com' as string | null,
    emailPlaceholder: '[PLACEHOLDER — EMAIL TO BE PROVIDED]',
    phone: '9346853657' as string | null,
    phonePlaceholder: '[PLACEHOLDER — PHONE TO BE PROVIDED]',
    instagramUrl: null as string | null,
    instagramPlaceholder: '[PLACEHOLDER — INSTAGRAM URL TO BE PROVIDED]',
    githubUrl: 'https://github.com/irfansd786',
    linkedinUrl: 'https://www.linkedin.com/in/sd-irfan-7a055b428/',
  },
  socialLinks: [
    {
      id: 'github',
      label: 'GitHub',
      url: 'https://github.com/irfansd786',
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      url: 'https://www.linkedin.com/in/sd-irfan-7a055b428/',
    },
    {
      id: 'instagram',
      label: 'Instagram',
      url: null, // Set your Instagram URL here when ready
      placeholderNote: 'Instagram URL configurable in src/data/personal.ts',
    },
  ] satisfies SocialLinkConfig[],
  contactService: {
    /**
     * Configure a real message delivery endpoint via environment variables:
     * - Custom backend / Formspree / endpoint: VITE_CONTACT_ENDPOINT
     * - Web3Forms (free instant delivery to irfansd1009@gmail.com): VITE_WEB3FORMS_KEY
     * - Or EmailJS: VITE_EMAILJS_SERVICE_ID, VITE_EMAILJS_TEMPLATE_ID, VITE_EMAILJS_PUBLIC_KEY
     */
    endpoint: import.meta.env.VITE_CONTACT_ENDPOINT as string | undefined,
    web3formsKey:
      (import.meta.env.VITE_WEB3FORMS_KEY as string | undefined) ||
      '1229f57a-3758-4711-95af-00aad52e3781',
    emailJsServiceId: import.meta.env.VITE_EMAILJS_SERVICE_ID as string | undefined,
    emailJsTemplateId: import.meta.env.VITE_EMAILJS_TEMPLATE_ID as string | undefined,
    emailJsPublicKey: import.meta.env.VITE_EMAILJS_PUBLIC_KEY as string | undefined,
  },
} as const;

export const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'education', label: 'Education' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'certificates', label: 'Certificates' },
  { id: 'achievements', label: 'Achievements' },
  { id: 'contact', label: 'Contact' },
] as const;

export type SectionId = (typeof NAV_ITEMS)[number]['id'];
