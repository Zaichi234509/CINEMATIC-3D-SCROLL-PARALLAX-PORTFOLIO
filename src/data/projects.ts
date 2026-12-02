export type Project = {
  id: string;
  number: string;
  title: string;
  shortTitle: string;
  category: string;
  /** One-word station sign rendered as floating 3D text above the project window. */
  sign: string;
  /** The title split into two display lines: the first solid, the second outlined. */
  titleLines: [string, string];
  description: string;
  technologies: string[];
  liveUrl: string;
  githubUrl: string;
  thumbnail?: string;
  thumbnailAlt?: string;
  previewUrl?: string;
  previewType?: 'remote' | 'local';
  imagePosition?: string;
};

/**
 * Project copy and destinations are transcribed from the portfolio brief.
 * Thumbnails are authentic assets from the corresponding project repositories;
 * projects without a repository image use the real site in an iframe preview.
 */
export const projects: Project[] = [
  {
    id: 'vrm-assistant',
    number: '01',
    title: 'HU TAO 3D AI VIRTUAL ASSISTANT',
    shortTitle: 'HU TAO · VRM ASSISTANT',
    category: '3D CHARACTER EXPERIENCE',
    sign: 'ASSISTANT',
    titleLines: ['HU TAO 3D AI', 'VIRTUAL ASSISTANT'],
    description: 'An immersive 3D character and AI assistant experience.',
    technologies: ['React', 'TypeScript', 'Three.js', '@pixiv/three-vrm', 'Tailwind CSS'],
    liveUrl: 'https://vrm-v1.vercel.app/',
    githubUrl: 'https://github.com/Zaichi234509/vrm-v1',
    thumbnail: '/images/projects/hu-tao-vrm.jpg',
    thumbnailAlt: 'Lantern-lit room environment from the Hu Tao VRM assistant project',
    imagePosition: 'center 52%',
  },
  {
    id: 'aot-archive',
    number: '02',
    title: 'ATTACK ON TITAN ARCHIVE',
    shortTitle: 'ATTACK ON TITAN · ARCHIVE',
    category: 'CINEMATIC 3D ARCHIVE',
    sign: 'ARCHIVE',
    titleLines: ['ATTACK ON TITAN', 'ARCHIVE'],
    description: 'Cinematic 3D scrollytelling with a world map, character archive, Titan bestiary, and timeline.',
    technologies: ['Next.js', 'TypeScript', 'Three.js', 'GSAP', 'Lenis'],
    liveUrl: 'https://aot-nine-gamma.vercel.app/',
    githubUrl: 'https://github.com/Zaichi234509/AOT',
    thumbnail: '/images/projects/attack-on-titan.png',
    thumbnailAlt: 'Shiganshina scene from the Attack on Titan Archive website',
    imagePosition: 'center 40%',
  },
  {
    id: 'lupa-agon',
    number: '03',
    title: 'LUPA: CHAMPION OF THE GREAT AGON',
    shortTitle: 'LUPA · GREAT AGON',
    category: 'PARALLAX EXPERIENCE',
    sign: 'PARALLAX',
    titleLines: ['LUPA: CHAMPION', 'OF THE GREAT AGON'],
    description: 'A 3D CSS parallax environment with ember particles, interactive tilt cards, and cinematic scrolling.',
    technologies: ['HTML', 'CSS', 'JavaScript', 'Tailwind CSS'],
    liveUrl: 'https://zaichi234509.github.io/lupa/',
    githubUrl: 'https://github.com/Zaichi234509/lupa',
    previewUrl: '/project-previews/lupa/index.html',
    previewType: 'local',
  },
  {
    id: 'denia-file',
    number: '04',
    title: 'DENIA: CLASSIFIED SUBJECT FILE',
    shortTitle: 'DENIA · SUBJECT FILE',
    category: 'CLASSIFIED DOSSIER',
    sign: 'DOSSIER',
    titleLines: ['DENIA: CLASSIFIED', 'SUBJECT FILE'],
    description: 'A classified dossier interface with multi-layer parallax, particles, and glitch effects.',
    technologies: ['HTML5', 'Tailwind CSS', 'Vanilla JavaScript', 'Phosphor Icons'],
    liveUrl: 'https://denia-kappa.vercel.app/',
    githubUrl: 'https://github.com/Zaichi234509/denia',
    thumbnail: '/images/projects/denia-dossier.webp',
    thumbnailAlt: 'Denia character artwork included in the Classified Subject File project',
    imagePosition: 'center 34%',
  },
  {
    id: 'for-you-quest',
    number: '05',
    title: 'FOR YOU: HAND GESTURE LOVE QUEST',
    shortTitle: 'FOR YOU · GESTURE QUEST',
    category: 'GESTURE-DRIVEN EXPERIENCE',
    sign: 'GESTURE',
    titleLines: ['FOR YOU: HAND GESTURE', 'LOVE QUEST'],
    description: 'Hand gesture recognition with an interactive 3D landmark simulator and personalized experience.',
    technologies: ['React', 'TypeScript', 'Tailwind CSS', 'Vite', 'MediaPipe Hands'],
    liveUrl: 'https://hand-gesture-rust.vercel.app/',
    githubUrl: 'https://github.com/Zaichi234509/hand-gesture',
    previewUrl: '/project-previews/hand-gesture/index.html',
    previewType: 'local',
  },
  {
    id: 'keyboard-lab',
    number: '06',
    title: 'FRAGRANCE IN THAW: HU TAO KEYBOARD',
    shortTitle: 'HU TAO · KEYBOARD LAB',
    category: '3D PRODUCT CONFIGURATOR',
    sign: 'KEYBOARD',
    titleLines: ['FRAGRANCE IN THAW:', 'HU TAO KEYBOARD'],
    description: 'An interactive 3D keyboard with procedural geometry, exploded anatomy, RGB lighting, and a configurator.',
    technologies: ['HTML', 'CSS', 'JavaScript', 'Three.js'],
    liveUrl: 'https://keyboard-rosy-nine.vercel.app/',
    githubUrl: 'https://github.com/Zaichi234509/Keyboard',
    thumbnail: '/images/projects/hu-tao-keyboard.jpg',
    thumbnailAlt: 'Hu Tao-inspired mechanical keyboard from Fragrance in Thaw',
    imagePosition: 'center 50%',
  },
  {
    id: 'sql-academy',
    number: '07',
    title: 'SQL ACADEMY',
    shortTitle: 'SQL ACADEMY',
    category: 'INTERACTIVE LEARNING',
    sign: 'SQL',
    titleLines: ['SQL', 'ACADEMY'],
    description: 'A gamified SQL curriculum with browser-based query execution, interactive exercises, and quizzes.',
    technologies: ['React', 'TypeScript', 'Vite', 'sql.js', 'Framer Motion'],
    liveUrl: 'https://query-game-sandy.vercel.app/',
    githubUrl: 'https://github.com/Zaichi234509/query-game',
    thumbnail: '/images/projects/sql-academy.png',
    thumbnailAlt: 'SQL Academy database illustration from the project repository',
    imagePosition: 'center 50%',
  },
  {
    id: 'carousel-lab',
    number: '08',
    title: 'HU TAO CAROUSEL LAB',
    shortTitle: 'HU TAO · CAROUSEL LAB',
    category: 'MOTION EXPERIMENTS',
    sign: 'CAROUSEL',
    titleLines: ['HU TAO', 'CAROUSEL LAB'],
    description: 'A collection of 3D carousel concepts, coverflow, cube rotation, orbit, helix, and interactive motion experiments.',
    technologies: ['HTML', 'CSS', 'Vanilla JavaScript'],
    liveUrl: 'https://carousel-xi-eight.vercel.app/',
    githubUrl: 'https://github.com/Zaichi234509/Carousel',
    thumbnail: '/images/projects/hu-tao-carousel.jpg',
    thumbnailAlt: 'Hu Tao illustration used in the Carousel Lab concepts',
    imagePosition: 'center 38%',
  },
];

export const portfolioLinks = {
  github: 'https://github.com/Zaichi234509',
  email: 'Jastinetolentino4@gmail.com',
  // One-page PDF generated from Jastineresumespc.docx and served from public/resume.
  // To update the resume, replace that PDF (or point this at a new file name).
  resume: `${import.meta.env.BASE_URL}resume/Jastine-Tolentino-Resume.pdf`,
} as const;
