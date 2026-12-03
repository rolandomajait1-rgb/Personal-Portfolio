import rolandoImg from '../assets/Imgs/rolando.jpg';
import landoImg from '../assets/Imgs/lando.jpg';
import lvccImg from '../assets/Imgs/lvcc.jpg';

import lazappeImg from '../assets/projects/lazappe-web.jpg';
import heraldImg from '../assets/projects/herald-web.jpg';
import arch3dImg from '../assets/projects/arch-3d.jpg';
import car3dImg from '../assets/projects/car-3d.jpg';
import mediaStudioImg from '../assets/projects/media-studio.jpg';

export const PROFILE = {
  name: 'Rolando M. Majait',
  initials: 'RM',
  roleHeadline: 'Full-Stack Web Developer · Blender 3D Artist · Visual Editor',
  portrait: rolandoImg,
  outdoorPhoto: landoImg,
  schoolEmblem: lvccImg,
  location: 'Brgy. 103 Palanog, Tacloban City, Philippines',
  shortLocation: 'Tacloban City, PH',
  email: 'rolandomajait1@gmail.com',
  phone: '09534775894',
  availability: 'Available for Work & Freelance',
  languages: ['English', 'Tagalog / Filipino'],
  resumeFile: 'Rolando_Majait_Resume.pdf',
  summary:
    'Building modern web applications, photorealistic Blender 3D visualizations, and cinematic photo & video stories from Tacloban City.',
  socials: {
    github: 'https://github.com/rolandomajait1-rgb/rolandomajait-rgb',
    linkedin: 'https://www.linkedin.com/in/rolando-majait-a81492337',
    facebook: 'https://www.facebook.com/share/1HzKhQ25hj/',
    instagram: 'https://www.instagram.com/landz.aki?igsh=MW9lcXB3cWRmcGowZw==',
  },
};

export const PROJECT_CATEGORIES = [
  { id: 'all', label: 'All Work' },
  { id: 'web', label: 'Web Dev' },
  { id: '3d', label: 'Blender 3D' },
  { id: 'media', label: 'Photo & Video' },
];

export const PROJECTS = [
  {
    id: 'lazappe',
    category: 'web',
    categoryLabel: 'Web Development',
    title: 'Lazappe E-Commerce',
    status: 'Completed',
    statusType: 'done',
    role: 'Full-Stack Developer',
    image: lazappeImg,
    description:
      'Full-stack React and Node.js e-commerce platform with product catalog, cart state, inventory management, and responsive dark UI.',
    tags: ['React', 'Node.js', 'REST API', 'E-Commerce'],
    highlights: [
      'Modular React storefront with smooth cart and inventory state',
      'Structured product catalog and responsive mobile-first checkout',
      'Clean dark-mode product card architecture',
    ],
  },
  {
    id: 'arch-design',
    category: '3d',
    categoryLabel: 'Blender 3D',
    title: 'Modern Architectural Visualization',
    status: 'Completed',
    statusType: 'done',
    role: 'Blender 3D Artist',
    image: arch3dImg,
    description:
      'Modern cantilevered architectural render combining realistic concrete, warm wood louvers, glass reflections, and twilight studio lighting.',
    tags: ['Blender', 'Cycles PBR', 'Architecture', 'Lighting'],
    highlights: [
      'Physically based materials for concrete, timber, glass, and water',
      'Balanced twilight exterior and warm interior architectural lighting',
      'Precision spatial scale and composition framing',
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
    image: heraldImg,
    description:
      'Interactive digital publication platform for La Verdad Christian College showcasing campus journalism with crisp typography across desktop and tablet.',
    tags: ['Laravel', 'React', 'Publishing CMS', 'UI/UX'],
    highlights: [
      'Editorial publishing workflow built for student journalists',
      'High-readability layout across desktop, tablet, and mobile',
      'Fast article navigation and clean visual hierarchy',
    ],
  },
  {
    id: '3d-car',
    category: '3d',
    categoryLabel: 'Blender 3D',
    title: '3D Automotive & Product Studio',
    status: 'In Progress',
    statusType: 'progress',
    role: '3D Modeler & Lighter',
    image: car3dImg,
    description:
      'Hard-surface automotive and product visualization focused on clean subdivision topology, metallic clearcoat shaders, and studio strip lighting.',
    tags: ['Blender', 'Hard-Surface', 'Studio Lighting', 'Animation'],
    highlights: [
      'Clean quad mesh topology for smooth aerodynamic contours',
      'Custom matte-metallic shaders with overhead softbox reflections',
      'Turntable camera rig prepared for showcase reels',
    ],
  },
  {
    id: 'cinema-video',
    category: 'media',
    categoryLabel: 'Photo & Video',
    title: 'Event Filming & Color Grading',
    status: 'Completed',
    statusType: 'done',
    role: 'Video Editor & Camera Op',
    image: mediaStudioImg,
    description:
      'End-to-end event video production, wedding filming, live streaming support, and cinematic color grading in Premiere Pro, DaVinci Resolve, and CapCut Pro.',
    tags: ['Premiere Pro', 'DaVinci Resolve', 'CapCut Pro', 'Live Stream'],
    highlights: [
      'Assistant video editor & camera operator for Junry Inot Films (2022)',
      'Birthday, wedding, and promotional video editing & pacing',
      'Consistent color grading and audio finishing',
    ],
  },
  {
    id: 'portrait-photo',
    category: 'media',
    categoryLabel: 'Photo & Video',
    title: 'Portrait & Event Photography',
    status: 'Completed',
    statusType: 'done',
    role: 'Freelance Photographer',
    image: landoImg,
    imgFocus: 'outdoor-focus',
    imgPos: 'center 40%',
    description:
      'Expressive portraits, birthday celebrations, and RTR event photoshoots focused on natural lighting, candid moments, and clean Lightroom retouching.',
    tags: ['Photography', 'Lightroom', 'Portraits', 'Events'],
    highlights: [
      'Event photographer for Roland Z birthday & party coverage (2023)',
      'Natural-light portrait direction and clean tonal color grading',
      'Fast gallery delivery via Lightroom and Canva',
    ],
  },
];

export const SKILL_PILLARS = [
  {
    id: 'web',
    title: 'Web Development',
    subtitle: 'Full-Stack & Interactive 3D',
    accent: '#3b82f6',
    skills: ['React', 'Node.js', 'TypeScript', 'Laravel', 'Three.js', 'HTML5 / CSS3', 'Responsive UI'],
  },
  {
    id: '3d',
    title: 'Blender 3D & Viz',
    subtitle: 'Modeling, Lighting & Motion',
    accent: '#818cf8',
    skills: ['Blender 3D', 'Cycles Render', 'Architectural Viz', 'Hard-Surface', 'Product 3D', 'VFX Animation'],
  },
  {
    id: 'media',
    title: 'Photo & Video',
    subtitle: 'Production & Post-Grading',
    accent: '#14b8a6',
    skills: ['Premiere Pro', 'DaVinci Resolve', 'CapCut Pro', 'Lightroom', 'Camera Operation', 'Canva'],
  },
];

export const EXPERIENCE_TIMELINE = [
  {
    period: '2023 — Present',
    role: 'Freelance Web Developer, Photographer & Video Editor',
    org: 'Independent · Tacloban City',
  },
  {
    period: '2023',
    role: 'Event Photographer',
    org: 'Roland Z (Birthdays & Party Coverage)',
  },
  {
    period: '2022',
    role: 'Assistant Video Editor & Photographer',
    org: 'Junry Inot Films (Weddings & Live Streaming)',
  },
];

export const EDUCATION_TIMELINE = [
  {
    period: 'Current',
    degree: 'BS in Information Systems',
    school: 'La Verdad Christian College',
  },
  {
    period: '2021 — 2023',
    degree: 'Associate in Computer Technology',
    school: 'La Verdad Christian College',
  },
  {
    period: '2019 — 2020',
    degree: 'Senior High School — GAS',
    school: 'Tacloban National Agricultural School',
  },
];

export const STATS = [
  { value: '10+', label: 'Projects' },
  { value: '3', label: 'Disciplines' },
  { value: '12+', label: 'Tools' },
  { value: '100%', label: 'Commitment' },
];

export const NAV_ITEMS = [
  { id: 'home', label: 'Overview' },
  { id: 'projects', label: 'Work' },
  { id: 'skills', label: 'Skills' },
  { id: 'resume', label: 'Resume' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
];
