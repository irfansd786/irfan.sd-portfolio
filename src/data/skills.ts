export interface SkillCategory {
  code: string;
  title: string;
  skills: readonly string[];
}

export interface SkillPaperStyle {
  bg: string;
  text: string;
  border: string;
  isDark: boolean;
}

/**
 * Ten-colour paper-bill palette handed out sequentially as skills appear.
 * Light papers use near-black ink; dark/saturated papers use crisp white ink.
 */
export const SLIP_PAPER_PALETTE: readonly SkillPaperStyle[] = [
  { bg: '#ff5fa8', text: '#111114', border: '#e1428a', isDark: false }, // Pink
  { bg: '#ffd23f', text: '#111114', border: '#e5b822', isDark: false }, // Yellow
  { bg: '#3f6bff', text: '#ffffff', border: '#2a50d8', isDark: true },  // Blue
  { bg: '#3fe0a8', text: '#111114', border: '#27c28c', isDark: false }, // Mint
  { bg: '#ff8a2a', text: '#111114', border: '#df6c12', isDark: false }, // Orange
  { bg: '#8b5cff', text: '#ffffff', border: '#703fe3', isDark: true },  // Purple
  { bg: '#c8f03c', text: '#111114', border: '#abd322', isDark: false }, // Lime
  { bg: '#5cc8ff', text: '#111114', border: '#38adeb', isDark: false }, // Sky
  { bg: '#1c1c22', text: '#ffffff', border: '#35353f', isDark: true },  // Obsidian
  { bg: '#ffffff', text: '#111114', border: '#d4d4dc', isDark: false }, // Crisp White
] as const;

export const SKILL_DESCRIPTIONS: Record<string, string> = {
  JavaScript: 'Core browser & server runtime for interactive UIs, async pipelines, and WebGL canvases.',
  Python: 'Primary language for AI workflows, FastAPI backends, automation scripts, and data processing.',
  C: 'Systems fundamentals, memory management, data structures, and algorithmic problem solving.',
  TypeScript: 'Strict end-to-end type safety across React frontends, API contracts, and state machines.',
  'React.js': 'Component architecture, custom hooks, concurrent rendering, and rich interactive interfaces.',
  'Next.js': 'App Router, SSR/RSC hybrid rendering, API routes, and production web optimization.',
  HTML5: 'Semantic landmarks, native dialogs/popovers, accessible markup, and clean document structure.',
  CSS3: 'Modern grid/flexbox layouts, custom properties, 3D transforms, and compositor-friendly motion.',
  'Tailwind CSS': 'Rapid design-system token implementation, responsive utilities, and themeable components.',
  'Node.js': 'Event-driven server applications, CLI tooling, and real-time backend integrations.',
  'Express.js': 'Modular REST routing, middleware pipelines, validation, and lightweight service APIs.',
  FastAPI: 'High-speed typed Python APIs with Pydantic validation and OpenAPI auto-documentation.',
  'REST APIs': 'Resource-oriented endpoint design, clean status contracts, pagination, and auth headers.',
  SQLite: 'Zero-config embedded relational storage for rapid prototypes, local apps, and edge services.',
  Firebase: 'Realtime data sync, cloud hosting, and rapid full-stack prototyping infrastructure.',
  Firestore: 'NoSQL document modeling, indexed queries, and security-rule-protected client access.',
  SQLAlchemy: 'Typed ORM modeling, relational joins, and clean database session management in Python.',
  'JWT Authentication': 'Stateless token signing, refresh flows, role guards, and protected route middleware.',
  'OpenAI API': 'Structured JSON outputs, tool/function calling, embeddings, and conversational assistants.',
  'Google Gemini API': 'Multimodal reasoning, long-context document analysis, and generative AI product flows.',
  'Groq AI': 'Ultra-low-latency LLM inference for responsive real-time AI interfaces and agents.',
  Figma: 'Component libraries, editorial typography systems, interactive prototypes, and UI handoff.',
  'Responsive Web Design': 'Fluid layouts from 390px mobile viewports up to 1440px+ desktop canvases.',
  'User Interface Design': 'Tactile hierarchy, contrast discipline, micro-interactions, and purposeful whitespace.',
  Git: 'Branching workflows, clean commit histories, rebasing, and collaborative code management.',
  GitHub: 'Pull requests, issue tracking, CI workflows, and open-source project maintenance.',
  'VS Code': 'Configured workspace extensions, debugging, linting integration, and rapid refactoring.',
  'Framer Motion': 'Spring physics, layout transitions, and reduced-motion-aware React choreography.',
  Recharts: 'Responsive, composable data visualizations and interactive analytics dashboards.',
  'MapLibre GL': 'Hardware-accelerated vector maps, custom markers, and geospatial UI layers.',
};

export const SKILL_CATEGORIES: readonly SkillCategory[] = [
  {
    code: '01',
    title: 'PROGRAMMING LANGUAGES',
    skills: ['JavaScript', 'Python', 'C', 'TypeScript'],
  },
  {
    code: '02',
    title: 'FRONTEND DEVELOPMENT',
    skills: ['React.js', 'Next.js', 'HTML5', 'CSS3', 'Tailwind CSS'],
  },
  {
    code: '03',
    title: 'BACKEND DEVELOPMENT',
    skills: ['Node.js', 'Express.js', 'FastAPI', 'REST APIs'],
  },
  {
    code: '04',
    title: 'DATABASES & AUTHENTICATION',
    skills: ['SQLite', 'Firebase', 'Firestore', 'SQLAlchemy', 'JWT Authentication'],
  },
  {
    code: '05',
    title: 'AI & GENERATIVE AI',
    skills: ['OpenAI API', 'Google Gemini API', 'Groq AI'],
  },
  {
    code: '06',
    title: 'UI/UX & DESIGN',
    skills: ['Figma', 'Responsive Web Design', 'User Interface Design'],
  },
  {
    code: '07',
    title: 'TOOLS & LIBRARIES',
    skills: ['Git', 'GitHub', 'VS Code', 'Framer Motion', 'Recharts', 'MapLibre GL'],
  },
] as const;
