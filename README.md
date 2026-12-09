# SD. IRFAN — Personal Developer Portfolio

Interactive single-page personal portfolio for **SD. Irfan** (B.Tech CSE — Artificial Intelligence), built with **React 19**, **TypeScript**, **Vite**, **Tailwind CSS v4**, **Framer Motion**, **GSAP + ScrollTrigger**, **Three.js / React Three Fiber / Drei**, **OGL**, and **Lucide React**.

## Features & Sections

- **Interactive Intro (`IntroScreen`, `VenomButtonStage`)**: WebGL symbiote shader stage with custom glove pointer interaction before entering the main portfolio.
- **Hero & Theme Switch (`HeroSection`, `SpiralFlipCalendar`, `PullCordSwitch`, `VenomThemeTransition`)**:
  - Spiral flip-calendar cycling through roles (`Full-Stack Developer`, `UI/UX Designer`, `AI Developer`, `Creative Technologist`).
  - Pull-cord Edison bulb switch that triggers an organic Venom tendril View Transition into Dark Mode (`#000000`) and a circular reveal back to Light Mode (`#F5F1E8`).
- **About (`AboutSection`, `ParticlePortraitReveal`, `FoldText`)**: Scroll-synchronized canvas particle portrait assembly with brushstroke backdrop and GSAP 3D paper-unfolding `FoldText`.
- **Education (`EducationSection`, `HangingIdCard`)**: Scroll-animated curved zigzag education timeline paired with a draggable 3D hanging ID card.
- **Skills (`SkillsSection`, `PaperMoneyGun`)**: Interactive 3D `"SKILLS"` money gun (`React Three Fiber`) with category burst filters and tactile keycap triggers (`Spray my skills`, `Clean up`).
- **Projects (`ProjectsSection`, `FlexCarousel`, `ProjectItem`)**: WebGL liquid-curved carousel showcasing 5 real projects (**UNLIMITED choice**, **MediScan AI**, **Nikhil Fashions**, **Inventell**, and **CycloneShield AI**) with live demos and GitHub repository links.
- **Certifications (`CertificatesSection`, `ThreeDPaper`)**: Borderless 3D curved paper certificates (`PromptWars × Work Wizards Innovations` and `AI Hackathon 2026 – X-Factor`) that open in a clean full-screen view on tap.
- **Achievements (`AchievementsSection`)**: Hackathon milestones featuring award trophy photography.
- **Contact (`ContactSection`, `HolidayCalendar`, `ContactForm`, `PipCompanion`)**: Interactive holiday & time-slot scheduler paired with an animated **Pip** robot companion and direct email delivery.

## Project Structure & Data Files

- `src/data/assets.ts` — Centralized paths for portraits, project previews, certificates, and award trophies inside `public/assets/images/`.
- `src/data/personal.ts` — Hero copy, roles, About pillars, Education entries, Skills, and contact details.
- `src/data/projects.ts` — Project metadata, tech stacks, live URLs, and GitHub links.
- `src/data/certificates.ts` — Certificate titles, issuers, dates, and image paths.
- `src/data/achievements.ts` — Achievement entries and trophy images.

## Contact Form Configuration

The contact form supports FormSubmit out of the box and can optionally be connected to a custom endpoint, Web3Forms, or EmailJS by copying `.env.example` to `.env`:

1. `VITE_CONTACT_ENDPOINT` — Custom JSON POST endpoint.
2. `VITE_WEB3FORMS_ACCESS_KEY` — Web3Forms access key.
3. `VITE_EMAILJS_SERVICE_ID`, `VITE_EMAILJS_TEMPLATE_ID`, `VITE_EMAILJS_PUBLIC_KEY` — EmailJS credentials.

## Scripts

```bash
npm install      # Install dependencies
npm run dev      # Start Vite development server
npm run lint     # Run oxlint across the codebase
npm run build    # Type-check with tsc and build production bundle
npm run preview  # Preview production build locally
```
