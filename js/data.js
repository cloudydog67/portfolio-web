/**
 * Portfolio Content Data
 * ----------------------
 * Edit this file to customize your bio, Tech projects, skills, and Art + Craft showcase!
 * Each item supports an optional `image` URL (e.g. "assets/my-art.png");
 * if omitted, a handcrafted pixel-art scene (`artId`) is rendered automatically.
 */

export const PROFILE = {
  handle: 'cloudydog67',
  displayName: 'Cloudy',
  tagline: 'Maker of cozy code, pixel worlds & handmade things.',
  bio: 'Welcome to my little corner of the sky! I build lightweight web experiments and craft tactile art inspired by drifting clouds, pixel nostalgia, and glowing night lights.',
  status: 'Drifting through pixels & night lights',
  github: 'https://github.com/cloudydog67',
  email: 'cloudydog6@gmail.com',
};

export const TECH_SKILLS = [
  { name: 'HTML / CSS', level: 5, icon: 'spark' },
  { name: 'JavaScript', level: 4, icon: 'code' },
  { name: 'Pixel UI & Canvas', level: 5, icon: 'cloud' },
  { name: 'Mobile Perf', level: 4, icon: 'bolt' },
  { name: 'Creative Coding', level: 4, icon: 'star' },
  { name: 'Git & Web Deploy', level: 4, icon: 'chip' },
];

export const TECH_PROJECTS = [
  {
    id: 'sky-clock-engine',
    title: 'SkyClock Pixel Engine',
    category: 'web',
    year: '2026',
    artId: 'tech-sky',
    summary:
      'A real-time atmospheric pixel canvas that shifts sky palettes, clouds, and night lights automatically from dawn to midnight.',
    description:
      'Built to run smoothly even on older smartphones by rendering onto a crisp low-resolution pixel buffer scaled with nearest-neighbor rendering. Automatically pauses offscreen and respects reduced-motion settings.',
    tags: ['Canvas 2D', 'Pixel Shader', '60fps Mobile', 'Vanilla JS'],
    repo: 'https://github.com/cloudydog67/portfolio-web',
    demo: '#game',
  },
  {
    id: 'nightlight-synth',
    title: 'NightLight Chiptune Pad',
    category: 'tool',
    year: '2026',
    artId: 'tech-synth',
    summary:
      'Zero-dependency 8-bit Web Audio synthesizer for crafting cozy lullaby loops and retro game sound effects right in the browser.',
    description:
      'Generates triangle, square, and noise waveforms procedurally with envelope shaping so audio loads instantaneously with 0 KB of MP3 assets. Designed with large touch-friendly pixel pads.',
    tags: ['Web Audio API', 'Chiptune', 'Touch UI'],
    repo: 'https://github.com/cloudydog67',
    demo: '',
  },
  {
    id: 'cloud-notes',
    title: 'Pocket Cloud Notes',
    category: 'app',
    year: '2025',
    artId: 'tech-notes',
    summary:
      'Offline-first pixel sticky-note desk with local storage sync, keyboard shortcuts, and automatic night mode.',
    description:
      'A distraction-free micro-app inspired by handheld consoles. Keeps bundle size under 15 KB for instant cold-starts on mobile networks.',
    tags: ['PWA', 'LocalStorage', 'Micro-App'],
    repo: 'https://github.com/cloudydog67',
    demo: '',
  },
  {
    id: 'sprite-packer',
    title: 'Tiny Sprite Studio',
    category: 'tool',
    year: '2025',
    artId: 'tech-sprite',
    summary:
      'Browser-based 16x16 pixel sprite editor with live animation preview, palette swaps, and JSON/PNG export.',
    description:
      'Created to speed up drawing icons, clouds, and game characters on both desktop mice and mobile touchscreens without lag.',
    tags: ['Pixel Art', 'Canvas Tool', 'Export PNG'],
    repo: 'https://github.com/cloudydog67',
    demo: '',
  },
];

export const ART_CRAFT_ITEMS = [
  {
    id: 'midnight-lanterns',
    title: 'Midnight Sky Lanterns',
    category: 'pixel',
    medium: 'Pixel Art · 64×48 Canvas',
    year: '2026',
    artId: 'art-lanterns',
    summary:
      'Warm glowing paper lanterns drifting upward into a starry indigo sky over sleepy rooftops.',
    notes:
      'Experimented with a restricted 10-color palette and dithering halos to capture soft night-light glow using hard pixel edges.',
    materials: ['10-Color Palette', 'Pixel Dithering', 'Night Study'],
  },
  {
    id: 'cloud-clay-charm',
    title: 'Sleepy Cloud Keychain',
    category: 'craft',
    medium: 'Air-Dry Clay & Acrylic',
    year: '2026',
    artId: 'art-clay',
    summary:
      'Hand-sculpted puffy cloud charm with tiny golden star beads and pastel matte varnish.',
    notes:
      'Sculpted in lightweight air-dry clay, sanded smooth, hand-painted with soft twilight gradients, and sealed with glossy star accents.',
    materials: ['Air-Dry Clay', 'Pastel Acrylics', 'Star Beads'],
  },
  {
    id: 'window-lights-rain',
    title: 'City Lights at 11 PM',
    category: 'pixel',
    medium: 'Pixel Scene · Animation Study',
    year: '2025',
    artId: 'art-city',
    summary:
      'Cozy apartment windows glowing amber and mint against a deep navy cloud bank.',
    notes:
      'Inspired by looking out at neighborhood night lights while listening to lo-fi rain. Every lit window tells a tiny quiet story.',
    materials: ['Isometric Grid', 'Warm/Cool Contrast', 'Looping Glow'],
  },
  {
    id: 'starlight-embroidery',
    title: 'Constellation Hoop Patch',
    category: 'craft',
    medium: 'Hand Embroidery · Felt & Thread',
    year: '2025',
    artId: 'art-embroidery',
    summary:
      'Stitched crescent moon and golden cloud constellations on deep midnight felt.',
    notes:
      'Used metallic gold embroidery floss for the stars and French knots for tiny twinkling dust across a 4-inch wooden hoop.',
    materials: ['Midnight Felt', 'Gold Floss', '4" Wooden Hoop'],
  },
  {
    id: 'golden-hour-clouds',
    title: 'Peach Cumulus Study',
    category: 'illustration',
    medium: 'Digital Pixel Illustration',
    year: '2025',
    artId: 'art-sunset',
    summary:
      'Towering sunset clouds catching coral-pink highlights as twilight settles in.',
    notes:
      'Focused on crisp cloud volume using only 5 warm tones—from deep plum shadow to creamy sunlit gold.',
    materials: ['5-Tone Shading', 'Sky Study', 'Pixel Brush'],
  },
  {
    id: 'paper-nightlight-box',
    title: 'Layered Paper Shadowbox',
    category: 'craft',
    medium: 'Paper Cut Craft & Warm LED',
    year: '2026',
    artId: 'art-shadowbox',
    summary:
      'Five hand-cut cardstock cloud layers backlit by a warm fairy-light strip.',
    notes:
      'Stacked with 3mm foam spacers inside a small shadow frame so the warm fairy LEDs cast soft depth across each paper cloud ridge.',
    materials: ['Cardstock Layers', 'Warm Fairy LEDs', 'Craft Knife'],
  },
];
