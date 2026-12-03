import rolandoImg from '../assets/Imgs/rolando.jpg';
import landoImg from '../assets/Imgs/lando.jpg';
import lvccImg from '../assets/Imgs/lvcc.jpg';

export const PROFILE = {
  name: 'Rolando M. Majait',
  initials: 'RM',
  roleHeadline: 'Full-Stack Web Developer, Blender 3D Artist & Visual Editor',
  roles: [
    'Full-Stack Web Developer',
    'Blender 3D Artist & Visualizer',
    'Photographer & Video Editor',
    'BS Information Systems Student',
  ],
  portrait: rolandoImg,
  location: 'Brgy. 103 Palanog, Tacloban City, Philippines',
  shortLocation: 'Tacloban City, PH',
  email: 'rolandomajait1@gmail.com',
  phone: '09534775894',
  availability: 'Open for Opportunities & Freelance',
  languages: ['English', 'Tagalog / Filipino'],
  resumeFile: 'Rolando_Majait_Resume.pdf',
  summary:
    'I build modern full-stack web applications, craft clean 3D visualizations in Blender, and produce event photography & cinematic video edits. Grounded in continuous learning, reliability, and clear client communication.',
  socials: {
    github: 'https://github.com/rolandomajait1-rgb/rolandomajait-rgb',
    linkedin: 'https://www.linkedin.com/in/rolando-majait-a81492337',
    facebook: 'https://www.facebook.com/share/1HzKhQ25hj/',
    instagram: 'https://www.instagram.com/landz.aki?igsh=MW9lcXB3cWRmcGowZw==',
  },
};

export const SKILL_PILLARS = [
  {
    id: 'web',
    title: 'Web & Software Development',
    subtitle: 'Full-Stack Applications & Responsive Interfaces',
    accent: '#2563eb',
    summary:
      'Building maintainable front-end interfaces and structured back-end systems with modern JavaScript, React, Laravel, and clean responsive design.',
    skills: [
      { name: 'React', level: 88, detail: 'Component architecture, hooks, interactive UIs & SPAs' },
      { name: 'HTML5 / CSS3', level: 92, detail: 'Semantic markup, Flexbox/Grid, responsive layouts' },
      { name: 'Node.js', level: 80, detail: 'REST APIs, backend logic & full-stack integration' },
      { name: 'TypeScript', level: 78, detail: 'Type-safe frontend and API application workflows' },
      { name: 'Laravel', level: 76, detail: 'MVC web architecture, CRUD apps & database design' },
      { name: 'Three.js / WebGL', level: 75, detail: 'Interactive 3D web elements & studio viewports' },
    ],
  },
  {
    id: 'animation',
    title: '3D Modeling & Visualization',
    subtitle: 'Blender 3D, Architecture & Product Renders',
    accent: '#ea580c',
    summary:
      'Creating architectural layouts, automotive surface studies, product renders, and motion graphics using physically based materials and studio lighting.',
    skills: [
      { name: 'Blender 3D', level: 82, detail: 'Hard-surface & architectural modeling, scene layout' },
      { name: 'Lighting & Rendering', level: 80, detail: 'Studio lighting, Cycles/EEVEE & realistic shaders' },
      { name: 'Product Visualization', level: 78, detail: 'Clean studio renders & material detailing' },
      { name: '3D Animation & VFX', level: 74, detail: 'Turntables, camera rigs & motion sequences' },
    ],
  },
  {
    id: 'photography',
    title: 'Photography & Video Editing',
    subtitle: 'Event Coverage, Post-Production & Storytelling',
    accent: '#0d9488',
    summary:
      'End-to-end photo and video production covering birthdays, weddings, portraits, and live streaming — from camera operation to color grading.',
    skills: [
      { name: 'Adobe Premiere Pro', level: 86, detail: 'Promotional videos, event reels & narrative cuts' },
      { name: 'CapCut Pro', level: 90, detail: 'Social media content, fast-turnaround kinetic edits' },
      { name: 'DaVinci Resolve', level: 84, detail: 'Color grading, finishing & audio-visual polish' },
      { name: 'Adobe Lightroom', level: 88, detail: 'Portrait retouching, tone curves & gallery grading' },
      { name: 'Camera Operation', level: 85, detail: 'Event filming, portraits & live-stream setup' },
      { name: 'Canva & UI/UX', level: 85, detail: 'Brand graphics, layouts & visual presentation' },
    ],
  },
];

export const PROJECT_CATEGORIES = [
  { id: 'all', label: 'All Projects', accent: '#2563eb' },
  { id: 'web', label: 'Web Development', accent: '#2563eb' },
  { id: 'animation', label: '3D & Blender', accent: '#ea580c' },
  { id: 'photography', label: 'Photography & Video', accent: '#0d9488' },
  { id: 'upcoming', label: 'In Progress / Labs', accent: '#4f46e5' },
];

export const PROJECTS = [
  {
    id: 'lazappe',
    category: 'web',
    categoryLabel: 'Web Development',
    title: 'Lazappe E-Commerce Platform',
    status: 'Completed',
    statusType: 'done',
    role: 'Full-Stack Developer',
    description:
      'Full-stack e-commerce web application built with React and Node.js featuring product catalog management, shopping cart workflows, inventory tracking, and responsive design.',
    tags: ['React', 'Node.js', 'REST API', 'E-Commerce'],
    highlights: [
      'Modular React storefront with real-time cart and inventory state',
      'Structured product catalog and secure checkout architecture',
      'Mobile-first responsive layout optimized for fast browsing',
    ],
  },
  {
    id: 'laverdad-herald',
    category: 'web',
    categoryLabel: 'Web Development',
    title: 'La Verdad Herald Publisher',
    status: 'In Development',
    statusType: 'progress',
    role: 'Web Developer',
    description:
      'Digital publication platform developed for La Verdad Christian College to showcase campus journalism and creative works with clean reading typography and mobile-first navigation.',
    tags: ['Laravel', 'React', 'Publishing CMS', 'UI/UX'],
    highlights: [
      'Editorial publishing workflow tailored for student journalists',
      'Distraction-free article layout with media gallery support',
      'Optimized for readability across desktop and mobile devices',
    ],
  },
  {
    id: 'personal-portfolio',
    category: 'web',
    categoryLabel: 'Web Development',
    title: 'Interactive 3D Resume Portfolio',
    status: 'Live',
    statusType: 'live',
    role: 'Creator & Frontend Engineer',
    description:
      'Executive 3D web portfolio and interactive resume combining React 19, Vite, and Three.js studio lighting to present web development, Blender 3D, and photography work.',
    tags: ['React 19', 'Three.js', 'Vite', 'Responsive UI'],
    highlights: [
      'Skill-aligned 3D studio scene (Web UI, Blender Geometry & Camera Lens)',
      'Light and Dark studio themes built for clear recruiter readability',
      'Embedded interactive Blender viewport and direct PDF resume download',
    ],
  },
  {
    id: 'arch-design',
    category: 'animation',
    categoryLabel: '3D & Blender',
    title: 'Modern Architectural Visualization',
    status: 'Completed',
    statusType: 'done',
    role: 'Blender 3D Artist',
    description:
      'Modern architectural 3D visualization showcasing clean spatial layouts, realistic PBR materials, and balanced natural lighting compositions.',
    tags: ['Blender', 'Cycles Render', 'Architecture', 'PBR Materials'],
    highlights: [
      'Physically based materials for concrete, glass, and warm wood',
      'Natural daylight and interior studio lighting composition',
      'Precision architectural proportions and camera framing',
    ],
  },
  {
    id: '3d-car',
    category: 'animation',
    categoryLabel: '3D & Blender',
    title: '3D Automotive Modeling',
    status: 'In Progress',
    statusType: 'progress',
    role: '3D Modeler',
    description:
      'Detailed hard-surface car modeling and studio visualization focused on clean topology, metallic clearcoat shaders, and studio rim lighting.',
    tags: ['Blender', 'Hard-Surface', 'Shaders', 'Turntable'],
    highlights: [
      'Clean quad topology for smooth automotive body contours',
      'Custom metallic clearcoat shader and HDRI studio reflections',
      'Turntable animation rig prepared for showcase rendering',
    ],
  },
  {
    id: 'product-3d',
    category: 'animation',
    categoryLabel: '3D & Blender',
    title: '3D Product Visualization',
    status: 'In Development',
    statusType: 'progress',
    role: '3D Designer',
    description:
      'Commercial product modeling and studio lighting project crafted to highlight object aesthetics, materials, and surface precision for digital marketing.',
    tags: ['Blender', 'Product Viz', 'Texturing', 'Studio Lighting'],
    highlights: [
      'Close-up surface detailing and clean UV label mapping',
      'Three-point studio lighting designed for brand hero shots',
      'Motion-ready assets suitable for promotional video edits',
    ],
  },
  {
    id: 'birthday-event',
    category: 'photography',
    categoryLabel: 'Photography & Video',
    title: 'Birthday & Celebration Coverage',
    status: 'Completed',
    statusType: 'done',
    role: 'Photographer & Video Editor',
    description:
      'Full photo and video coverage for client birthday celebrations — combining candid event photography, clean Lightroom grading, and engaging highlight reels.',
    tags: ['Event Photo', 'Lightroom', 'Premiere Pro', 'Storytelling'],
    highlights: [
      'End-to-end production from event planning and shooting to delivery',
      'Consistent color grading crafted in Lightroom and Premiere Pro',
      'Curated digital gallery and social-ready video highlights',
    ],
  },
  {
    id: 'portrait-shoots',
    category: 'photography',
    categoryLabel: 'Photography & Video',
    title: 'Portrait Photography Sessions',
    status: 'Completed',
    statusType: 'done',
    role: 'Portrait Photographer',
    description:
      'Expressive portrait sessions emphasizing natural lighting direction, composition, authentic emotion, and natural color retouching.',
    tags: ['Portraiture', 'Lightroom', 'Color Grading', 'Composition'],
    highlights: [
      'Guided posing and ambient light composition for natural portraits',
      'True-to-life skin tones and clean tonal color grading',
      'High-resolution deliverables for print and digital profiles',
    ],
  },
  {
    id: 'rtr-event',
    category: 'photography',
    categoryLabel: 'Photography & Video',
    title: 'RTR Event & Live Media Coverage',
    status: 'Completed',
    statusType: 'done',
    role: 'Event Photographer',
    description:
      'Comprehensive event photography documenting key highlights and candid moments of the RTR celebration with cohesive post-production finishing.',
    tags: ['Event Media', 'Candid Shots', 'DaVinci Resolve', 'Canva'],
    highlights: [
      'Multi-angle stage and audience documentary coverage',
      'Fast culling, color balancing, and curated gallery delivery',
      'Visual assets prepared for event recaps and social sharing',
    ],
  },
  {
    id: 'mobile-app',
    category: 'upcoming',
    categoryLabel: 'Upcoming Labs',
    title: 'Cross-Platform Mobile Application',
    status: 'Research',
    statusType: 'planning',
    role: 'Developer & UI Designer',
    description:
      'Upcoming mobile application focused on clean navigation, accessibility, and practical everyday utility using modern cross-platform architecture.',
    tags: ['Mobile UX', 'Prototyping', 'Full-Stack'],
    highlights: [
      'User-centered wireframe studies and interface prototyping',
      'Designed to connect seamlessly with RESTful web backends',
    ],
  },
  {
    id: 'vfx-animation',
    category: 'upcoming',
    categoryLabel: 'Upcoming Labs',
    title: 'VFX & Motion Graphics Reel',
    status: 'Planning',
    statusType: 'planning',
    role: '3D & Video Artist',
    description:
      'Motion graphics and visual effects showcase combining Blender 3D compositing with DaVinci Resolve color finishing and rhythmic video editing.',
    tags: ['Blender VFX', 'DaVinci Resolve', 'Motion Design'],
    highlights: [
      'Integrating 3D elements into live-action footage via camera tracking',
      'Clean kinetic typography and sound-synced editorial pacing',
    ],
  },
];

export const EXPERIENCE_TIMELINE = [
  {
    period: '2023 — Present',
    role: 'Freelance Photographer, Video Editor & Web Developer',
    org: 'Self-Employed · Tacloban City',
    description:
      'Captured and edited high-quality photos and videos for events, portraits, and creative clients using Lightroom, Canva, Premiere Pro, CapCut Pro, and DaVinci Resolve, while building full-stack web applications and 3D Blender visualizations.',
    highlights: [
      'Managed end-to-end production from planning and shooting to final post-production',
      'Collaborated closely with clients to maintain visual consistency and timely delivery',
      'Built responsive React & Laravel web projects alongside 3D architectural renders',
    ],
    tools: ['React', 'Blender', 'DaVinci Resolve', 'Lightroom', 'Premiere Pro'],
  },
  {
    period: '2023',
    role: 'Event Photographer',
    org: 'Roland Z',
    description:
      'Provided event photography services for client birthdays and party celebrations with focus on candid storytelling, lighting balance, and clean post-processing.',
    highlights: [
      'Birthday & party event photoshoot direction and coverage',
      'Delivered polished, color-consistent photo galleries',
    ],
    tools: ['Camera Operation', 'Event Photography', 'Lightroom'],
  },
  {
    period: '2022',
    role: 'Assistant Video Editor & Photographer',
    org: 'Junry Inot Films',
    description:
      'Assisted in major event live streaming production, wedding filming, camera operation, and post-production video editing.',
    highlights: [
      'Supported live streaming production and multi-camera wedding filming',
      'Edited promotional and event video clips using Premiere Pro and CapCut Pro',
    ],
    tools: ['Premiere Pro', 'CapCut Pro', 'Live Streaming', 'Wedding Filming'],
  },
];

export const EDUCATION_TIMELINE = [
  {
    period: 'Current',
    degree: 'Bachelor of Science in Information Systems',
    school: 'La Verdad Christian College',
    note: 'Advancing software engineering, database architecture, systems design, and ethical leadership.',
  },
  {
    period: '2021 — 2023',
    degree: 'Associate in Computer Technology',
    school: 'La Verdad Christian College',
    note: 'Completed foundational web development, programming, and IT infrastructure training.',
  },
  {
    period: '2019 — 2020',
    degree: 'Senior High School — General Academic Strand',
    school: 'Tacloban National Agricultural School',
    note: 'General academic foundation with strong creative and technical focus.',
  },
];

export const ABOUT_CARDS = [
  {
    id: 'profile',
    eyebrow: 'BACKGROUND',
    title: 'Web Developer & Creative Technologist',
    image: rolandoImg,
    imageFit: 'cover',
    description:
      'Based in Tacloban City, I combine full-stack web development with visual storytelling. Guided by integrity, continuous learning, and Christian values, I aim to deliver clean, reliable work that helps clients and teams communicate clearly.',
  },
  {
    id: 'education',
    eyebrow: 'ACADEMICS',
    title: 'La Verdad Christian College',
    image: lvccImg,
    imageFit: 'contain',
    description:
      'After completing my Associate in Computer Technology (2021–2023), I am pursuing a Bachelor of Science in Information Systems at La Verdad Christian College — developing both technical skill and strong moral character.',
  },
  {
    id: 'visuals',
    eyebrow: 'PHOTO & FILM',
    title: 'Photography & Video Editing',
    image: landoImg,
    imageFit: 'cover',
    description:
      'Behind the camera and in the editing timeline, I focus on authentic emotion, clean composition, and natural color — turning birthdays, weddings, and everyday moments into lasting stories.',
  },
];

export const ARCHIVE_ITEMS = [
  {
    id: 'arch-portrait',
    category: 'PORTRAITURE',
    title: 'Academic Portrait Study',
    spec: 'STUDIO KEY LIGHT · TACLOBAN',
    image: rolandoImg,
    imageFit: 'cover',
    caption: 'Formal graduation portrait framed with balanced studio lighting and neutral backdrop contrast.',
  },
  {
    id: 'arch-outdoor',
    category: 'OUTDOOR PHOTO',
    title: 'Coastal Natural Light Frame',
    spec: 'DAYLIGHT · LEYTE COAST',
    image: landoImg,
    imageFit: 'cover',
    caption: 'Outdoor editorial shot capturing natural golden daylight, warm tones, and candid coastal composition.',
  },
  {
    id: 'arch-villa',
    category: 'BLENDER 3D',
    title: 'Modern Architectural Pavilion',
    spec: 'CYCLES PBR · ELEVATION STUDY',
    artworkId: 'arch-design',
    caption: 'Cantilevered architectural massing study combining concrete, glass, and warm timber surfaces. Replace with your .png render anytime in portfolioData.js.',
  },
  {
    id: 'arch-auto',
    category: 'BLENDER 3D',
    title: 'Hard-Surface Automotive Mesh',
    spec: 'SUB-D QUAD TOPOLOGY · BLENDER',
    artworkId: '3d-car',
    caption: 'Precision automotive bodywork surface study modeled for clearcoat metallic shaders and studio turntable animation.',
  },
  {
    id: 'arch-event',
    category: 'PHOTO & VIDEO',
    title: 'Event & Wedding Color Grade',
    spec: 'DAVINCI RESOLVE · LIGHTROOM',
    artworkId: 'birthday-event',
    caption: 'Candid celebration storytelling graded for warm skin tones and cohesive cinematic pacing across stills and highlight reels.',
  },
  {
    id: 'arch-lvcc',
    category: 'ACADEMICS',
    title: 'La Verdad Christian College',
    spec: 'BSIS · ACT GRADUATE 2023',
    image: lvccImg,
    imageFit: 'contain',
    caption: 'Official emblem of La Verdad Christian College — institution nurturing technical excellence and Christian values.',
  },
];

export const STATS = [
  { value: '10+', label: 'Projects Delivered' },
  { value: '3', label: 'Core Disciplines' },
  { value: '12+', label: 'Tools & Frameworks' },
  { value: '100%', label: 'Client Commitment' },
];

export const NAV_ITEMS = [
  { id: 'home', label: 'Overview' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'resume', label: 'Resume' },
  { id: 'about', label: 'Studio' },
  { id: 'contact', label: 'Contact' },
];
