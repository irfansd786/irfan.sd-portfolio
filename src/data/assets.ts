/**
 * Centralized Asset Configuration
 * Replace any path below when swapping temporary placeholders with final assets.
 * All files live inside `public/assets/` so paths resolve cleanly from the app root.
 */
export const ASSET_PATHS = {
  portraits: {
    heroAnime: '/assets/images/hero-anime-irfan.png',
    aboutOriginal: '/assets/images/about-portrait-cutout.png',
    aboutBrush: '/assets/images/about-brush-stroke.png',
    idCardAvatar: '/assets/images/id-card-irfan.jpg',
  },
  projects: {
    inventell: '/assets/images/projects/inventell.jpg',
    unlimitedChoice: '/assets/images/projects/unlimited-choice.jpg',
    cycloneShield: '/assets/images/projects/cycloneshield.jpg',
    medScan: '/assets/images/projects/medscan.jpg',
    nickelFashion: '/assets/images/projects/nickel-fashion.jpg',
  },
  certificates: {
    promptWars: '/assets/images/certificates/promptwars-certificate.jpg',
    xFactor: '/assets/images/certificates/xfactor-certificate.jpg',
  },
  awards: {
    promptWarsTrophy: '/assets/images/awards/promptwars-trophy.jpg',
    goldTrophy: '/assets/images/awards/hackathon-gold-trophy.jpg',
  },
  models: {
    /**
     * Future 3D GLB/GLTF model path for the Skills section.
     * Place your file at `public/assets/models/gun-placeholder.glb` and set `enabled: true`.
     */
    skillsGunModel: '/assets/models/gun-placeholder.glb',
    skillsGunModelEnabled: false,
  },
} as const;
