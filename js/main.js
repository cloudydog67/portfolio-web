import { PROFILE, TECH_SKILLS, TECH_PROJECTS, ART_CRAFT_ITEMS } from './data.js';
import { drawCloudyMascot, renderPixelArtwork } from './pixel-art.js';
import { PixelSkyEngine, SKY_PALETTES } from './sky.js';
import { CloudyDriftGame } from './game.js';

const MASCOT_LINES = [
  'Tap the sky for stars! ✨',
  'Try switching Dawn → Night!',
  'Catch lanterns in Cloudy Drift!',
  'Boop! Soft clouds ahead ☁️',
  'Built light so phones stay zippy!',
  'Night lights make the best pixels 🌙',
];

function populateProfile() {
  document.getElementById('profile-handle').textContent = PROFILE.handle;
  document.getElementById('profile-name').textContent = PROFILE.displayName;
  document.getElementById('profile-tagline').textContent = PROFILE.tagline;
  document.getElementById('profile-bio').textContent = PROFILE.bio;
  document.getElementById('github-link').href = PROFILE.github;
  document.getElementById('email-link').href = `mailto:${PROFILE.email}`;
}

function renderSkills() {
  const grid = document.getElementById('skills-grid');
  grid.innerHTML = '';
  for (const skill of TECH_SKILLS) {
    const row = document.createElement('div');
    row.className = 'skill-item';

    const name = document.createElement('span');
    name.className = 'skill-name';
    name.textContent = skill.name;

    const pips = document.createElement('div');
    pips.className = 'skill-pips';
    pips.setAttribute('aria-label', `${skill.level} out of 5`);
    for (let i = 1; i <= 5; i++) {
      const pip = document.createElement('span');
      pip.className = `pip${i <= skill.level ? ' filled' : ''}`;
      pips.appendChild(pip);
    }

    row.append(name, pips);
    grid.appendChild(row);
  }
}

function createArtThumbnail(item) {
  if (item.image) {
    const img = document.createElement('img');
    img.src = item.image;
    img.alt = item.title;
    img.loading = 'lazy';
    return img;
  }
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 40;
  canvas.setAttribute('aria-label', `${item.title} pixel artwork preview`);
  renderPixelArtwork(canvas, item.artId);
  return canvas;
}

function renderTechGrid(filter = 'all', onInspect) {
  const grid = document.getElementById('tech-grid');
  grid.innerHTML = '';

  const list =
    filter === 'all' ? TECH_PROJECTS : TECH_PROJECTS.filter((p) => p.category === filter);

  for (const project of list) {
    const card = document.createElement('article');
    card.className = 'item-card';

    const artWrap = document.createElement('div');
    artWrap.className = 'card-art-wrap';
    artWrap.appendChild(createArtThumbnail(project));

    const badge = document.createElement('span');
    badge.className = 'card-badge';
    badge.textContent = project.category.toUpperCase();
    artWrap.appendChild(badge);
    artWrap.addEventListener('click', () => onInspect('tech', project));

    const body = document.createElement('div');
    body.className = 'card-body';

    const meta = document.createElement('div');
    meta.className = 'card-meta-line';
    meta.innerHTML = `<span>PROJECT // ${project.year}</span>`;

    const title = document.createElement('h3');
    title.className = 'card-title';
    title.textContent = project.title;

    const summary = document.createElement('p');
    summary.className = 'card-summary';
    summary.textContent = project.summary;

    const tags = document.createElement('div');
    tags.className = 'tag-list';
    for (const tag of project.tags) {
      const span = document.createElement('span');
      span.className = 'pixel-tag';
      span.textContent = tag;
      tags.appendChild(span);
    }

    const actions = document.createElement('div');
    actions.className = 'card-actions';

    const inspectBtn = document.createElement('button');
    inspectBtn.type = 'button';
    inspectBtn.className = 'card-btn';
    inspectBtn.textContent = 'Inspect';
    inspectBtn.addEventListener('click', () => onInspect('tech', project));
    actions.appendChild(inspectBtn);

    if (project.repo) {
      const repoLink = document.createElement('a');
      repoLink.className = 'card-btn';
      repoLink.href = project.repo;
      repoLink.target = '_blank';
      repoLink.rel = 'noopener noreferrer';
      repoLink.textContent = 'Code ↗';
      actions.appendChild(repoLink);
    }

    body.append(meta, title, summary, tags, actions);
    card.append(artWrap, body);
    grid.appendChild(card);
  }
}

function renderArtGrid(filter = 'all', onInspect) {
  const grid = document.getElementById('art-grid');
  grid.innerHTML = '';

  const list =
    filter === 'all' ? ART_CRAFT_ITEMS : ART_CRAFT_ITEMS.filter((a) => a.category === filter);

  for (const work of list) {
    const card = document.createElement('article');
    card.className = 'item-card';

    const artWrap = document.createElement('div');
    artWrap.className = 'card-art-wrap';
    artWrap.appendChild(createArtThumbnail(work));

    const badge = document.createElement('span');
    badge.className = 'card-badge';
    badge.textContent = work.category.toUpperCase();
    artWrap.appendChild(badge);
    artWrap.addEventListener('click', () => onInspect('art', work));

    const body = document.createElement('div');
    body.className = 'card-body';

    const meta = document.createElement('div');
    meta.className = 'card-meta-line';
    meta.innerHTML = `<span>${work.medium}</span><span>${work.year}</span>`;

    const title = document.createElement('h3');
    title.className = 'card-title';
    title.textContent = work.title;

    const summary = document.createElement('p');
    summary.className = 'card-summary';
    summary.textContent = work.summary;

    const tags = document.createElement('div');
    tags.className = 'tag-list';
    for (const mat of work.materials) {
      const span = document.createElement('span');
      span.className = 'pixel-tag';
      span.textContent = mat;
      tags.appendChild(span);
    }

    const actions = document.createElement('div');
    actions.className = 'card-actions';

    const viewBtn = document.createElement('button');
    viewBtn.type = 'button';
    viewBtn.className = 'card-btn';
    viewBtn.textContent = 'View Piece + Notes';
    viewBtn.addEventListener('click', () => onInspect('art', work));
    actions.appendChild(viewBtn);

    body.append(meta, title, summary, tags, actions);
    card.append(artWrap, body);
    grid.appendChild(card);
  }
}

function setupModal() {
  const backdrop = document.getElementById('item-modal');
  const closeBtn = document.getElementById('modal-close');
  const kicker = document.getElementById('modal-kicker');
  const canvas = document.getElementById('modal-canvas');
  const subtitle = document.getElementById('modal-subtitle');
  const title = document.getElementById('modal-title');
  const desc = document.getElementById('modal-desc');
  const tagsEl = document.getElementById('modal-tags');
  const actionsEl = document.getElementById('modal-actions');

  const close = () => {
    backdrop.hidden = true;
  };

  closeBtn.addEventListener('click', close);
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !backdrop.hidden) close();
  });

  return function openModal(kind, item) {
    kicker.textContent = kind === 'tech' ? 'TECH_INSPECT.DAT' : 'CRAFT_LOG.DAT';
    renderPixelArtwork(canvas, item.artId);
    subtitle.textContent =
      kind === 'tech' ? `${item.category.toUpperCase()} · ${item.year}` : `${item.medium} · ${item.year}`;
    title.textContent = item.title;
    desc.textContent = kind === 'tech' ? item.description : `${item.summary} ${item.notes}`;

    tagsEl.innerHTML = '';
    const chips = kind === 'tech' ? item.tags : item.materials;
    for (const c of chips) {
      const span = document.createElement('span');
      span.className = 'pixel-tag';
      span.textContent = c;
      tagsEl.appendChild(span);
    }

    actionsEl.innerHTML = '';
    if (kind === 'tech' && item.repo) {
      const a = document.createElement('a');
      a.className = 'pixel-btn pixel-btn-primary';
      a.href = item.repo;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.textContent = 'View on GitHub ↗';
      actionsEl.appendChild(a);
    }
    if (kind === 'tech' && item.demo) {
      const d = document.createElement('a');
      d.className = 'pixel-btn pixel-btn-accent';
      d.href = item.demo;
      d.textContent = 'Try Demo ▶';
      d.addEventListener('click', close);
      actionsEl.appendChild(d);
    }

    backdrop.hidden = false;
    closeBtn.focus();
  };
}

function setupScrollReveal() {
  const els = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('is-visible'));
    return;
  }
  const obs = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.08 }
  );
  els.forEach((el) => obs.observe(el));
}

function updateClockDisplay(theme, mode) {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  document.getElementById('live-clock').textContent = `${hh}:${mm}`;

  const pal = SKY_PALETTES[theme];
  const modeSuffix = mode === 'auto' ? ' (Live)' : ' (Preview)';
  document.getElementById('sky-label').textContent = `${pal.label} Sky${modeSuffix}`;
  document.getElementById('hero-greeting').textContent = pal.greeting;

  // Keep mobile browser address bar color matched to current sky!
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  if (themeMeta) themeMeta.setAttribute('content', pal.bands[1]);
}

function init() {
  populateProfile();
  renderSkills();

  const openModal = setupModal();
  renderTechGrid('all', openModal);
  renderArtGrid('all', openModal);

  // Filter buttons for Tech & Art+Craft
  document.getElementById('tech-filters').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-filter]');
    if (!btn) return;
    document
      .querySelectorAll('#tech-filters .filter-btn')
      .forEach((b) => b.classList.toggle('active', b === btn));
    renderTechGrid(btn.dataset.filter, openModal);
  });

  document.getElementById('art-filters').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-filter]');
    if (!btn) return;
    document
      .querySelectorAll('#art-filters .filter-btn')
      .forEach((b) => b.classList.toggle('active', b === btn));
    renderArtGrid(btn.dataset.filter, openModal);
  });

  // Mini Game instance
  const game = new CloudyDriftGame({
    canvas: document.getElementById('game-canvas'),
    scoreEl: document.getElementById('game-score'),
    bestEl: document.getElementById('game-best'),
    comboEl: document.getElementById('game-combo'),
    overlay: document.getElementById('game-overlay'),
    overlayTitle: document.getElementById('overlay-title'),
    overlaySub: document.getElementById('overlay-sub'),
    startBtn: document.getElementById('game-start-btn'),
    pauseBtn: document.getElementById('game-pause-btn'),
    sfxBtn: document.getElementById('game-sfx-btn'),
    boostBtn: document.getElementById('mobile-boost-btn'),
  });

  // Animated Cloudy Dog Mascot
  const mascotCanvas = document.getElementById('mascot-canvas');
  let mascotFrame = 0;
  let currentTheme = 'night';

  const drawMascot = () => drawCloudyMascot(mascotCanvas, mascotFrame, currentTheme);

  // Pixel Sky Engine
  const skyCanvas = document.getElementById('sky-canvas');
  const sky = new PixelSkyEngine(skyCanvas, (theme, mode) => {
    currentTheme = theme;
    updateClockDisplay(theme, mode);
    game.setTheme(theme);
    drawMascot();
  });

  currentTheme = sky.theme;
  updateClockDisplay(sky.theme, sky.mode);
  game.setTheme(sky.theme);
  drawMascot();

  // Gentle 2.5fps sprite animation for mascot (negligible CPU on phones)
  setInterval(() => {
    if (!document.hidden && !sky.ecoMode) {
      mascotFrame++;
      drawMascot();
    }
  }, 420);

  // Update clock every 15s
  setInterval(() => updateClockDisplay(sky.theme, sky.mode), 15000);

  // Sky time-of-day pills
  document.querySelector('.time-pills').addEventListener('click', (e) => {
    const pill = e.target.closest('[data-sky-mode]');
    if (!pill) return;
    document
      .querySelectorAll('.time-pill')
      .forEach((p) => p.classList.toggle('active', p === pill));
    sky.setMode(pill.dataset.skyMode);
  });

  // Eco / Motion toggle
  const ecoBtn = document.getElementById('eco-toggle');
  const syncEcoUI = () => {
    ecoBtn.textContent = sky.ecoMode ? 'FX:ECO' : 'FX:ON';
    ecoBtn.setAttribute('aria-pressed', String(sky.ecoMode));
  };
  syncEcoUI();
  ecoBtn.addEventListener('click', () => {
    sky.setEcoMode(!sky.ecoMode);
    syncEcoUI();
  });

  // Mobile nav menu toggle
  const menuToggle = document.getElementById('menu-toggle');
  const mainNav = document.getElementById('main-nav');
  menuToggle.addEventListener('click', () => {
    const isOpen = mainNav.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(isOpen));
  });
  mainNav.addEventListener('click', (e) => {
    if (e.target.closest('.nav-link')) {
      mainNav.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
    }
  });

  // Interactive mascot petting & speech bubble
  let lineIdx = 0;
  const speechEl = document.getElementById('mascot-speech');
  document.getElementById('mascot-btn').addEventListener('click', (e) => {
    lineIdx = (lineIdx + 1) % MASCOT_LINES.length;
    speechEl.textContent = MASCOT_LINES[lineIdx];
    mascotFrame++;
    drawMascot();
    sky.spawnSparkle(e.clientX, e.clientY);
  });

  // Tap empty background sky for cozy pixel star sparkles
  document.addEventListener(
    'pointerdown',
    (e) => {
      if (!e.target.closest('button, a, canvas, .pixel-window, .item-card')) {
        sky.spawnSparkle(e.clientX, e.clientY);
      }
    },
    { passive: true }
  );

  setupScrollReveal();
}

document.addEventListener('DOMContentLoaded', init);
