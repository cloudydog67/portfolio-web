/**
 * Dynamic Time-of-Day Pixel Sky Engine
 * ------------------------------------
 * Renders a crisp low-resolution pixel-art sky (dawn, day, dusk, night)
 * with dithered bands, multi-layer pixel clouds, stars, moon/sun,
 * floating glowing night lights, and distant lit skyline.
 *
 * Mobile-optimized:
 * - Low logical resolution (~300x180) scaled with CSS image-rendering: pixelated
 * - Capped to ~20fps retro animation cadence (saves >60% battery & CPU on phones)
 * - Auto-pauses when tab is hidden or reduced-motion/eco mode is active
 */

export const SKY_PALETTES = {
  dawn: {
    label: 'Dawn',
    greeting: 'Good morning',
    bands: ['#291f52', '#5b3670', '#a95885', '#e38d8c', '#ffd29d'],
    cloudTop: '#fff3e8',
    cloudMid: '#f8c8be',
    cloudShade: '#b87690',
    farCloud: '#8a527c',
    celestial: '#ffe699',
    celestialGlow: 'rgba(255, 224, 150, 0.22)',
    horizon: '#33224d',
    horizonLight: '#ffd166',
    starAlpha: 0.45,
    lanternCount: 3,
    isNight: false,
  },
  day: {
    label: 'Day',
    greeting: 'Sunny skies',
    bands: ['#286fd1', '#4896ec', '#75befa', '#a8dcff', '#d9f2ff'],
    cloudTop: '#ffffff',
    cloudMid: '#eef7ff',
    cloudShade: '#b7d4f4',
    farCloud: '#9ccbff',
    celestial: '#fff4a3',
    celestialGlow: 'rgba(255, 248, 190, 0.28)',
    horizon: '#5587c9',
    horizonLight: null,
    starAlpha: 0,
    lanternCount: 0,
    isNight: false,
  },
  dusk: {
    label: 'Dusk',
    greeting: 'Golden hour',
    bands: ['#181644', '#492563', '#963b69', '#dc645b', '#ffad5a'],
    cloudTop: '#ffd9a8',
    cloudMid: '#e88b7d',
    cloudShade: '#7d3861',
    farCloud: '#5f2d5e',
    celestial: '#ffbe6b',
    celestialGlow: 'rgba(255, 168, 92, 0.25)',
    horizon: '#1e153b',
    horizonLight: '#ffca6b',
    starAlpha: 0.65,
    lanternCount: 8,
    isNight: false,
  },
  night: {
    label: 'Night',
    greeting: 'Starry night',
    bands: ['#070b20', '#0e1638', '#172354', '#223370', '#2e4488'],
    cloudTop: '#566fa8',
    cloudMid: '#374c82',
    cloudShade: '#1d2b57',
    farCloud: '#1b2852',
    celestial: '#fff6cc',
    celestialGlow: 'rgba(255, 243, 184, 0.18)',
    horizon: '#090d22',
    horizonLight: '#ffd166',
    starAlpha: 1,
    lanternCount: 16,
    isNight: true,
  },
};

export function getThemeForHour(hour) {
  if (hour >= 5 && hour < 9) return 'dawn';
  if (hour >= 9 && hour < 17) return 'day';
  if (hour >= 17 && hour < 20) return 'dusk';
  return 'night';
}

export class PixelSkyEngine {
  constructor(canvas, onThemeChange) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.onThemeChange = onThemeChange;

    this.mode = 'auto'; // 'auto' | 'dawn' | 'day' | 'dusk' | 'night'
    this.theme = getThemeForHour(new Date().getHours());
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.ecoMode = this.reducedMotion;

    this.W = 280;
    this.H = 160;
    this.tick = 0;
    this.lastFrameTime = 0;
    this.frameInterval = 1000 / 20; // 20fps cozy pixel cadence
    this.rafId = null;

    this.stars = [];
    this.clouds = [];
    this.lanterns = [];
    this.birds = [];
    this.buildings = [];
    this.sparkles = [];
    this.shootingStar = null;

    this.resize();
    this.initSceneObjects();
    this.applyTheme(this.theme, true);

    this._onResize = this.debounce(() => {
      this.resize();
      this.initSceneObjects();
      this.renderFrame();
    }, 180);

    this._onVisibility = () => {
      if (document.hidden) {
        this.stop();
      } else if (!this.ecoMode) {
        this.start();
      }
    };

    window.addEventListener('resize', this._onResize, { passive: true });
    document.addEventListener('visibilitychange', this._onVisibility);

    // Check real-world clock every minute when in 'auto' mode
    this._clockTimer = setInterval(() => {
      if (this.mode === 'auto') {
        const next = getThemeForHour(new Date().getHours());
        if (next !== this.theme) {
          this.applyTheme(next);
        }
      }
    }, 60000);

    this.renderFrame();
    if (!this.ecoMode) {
      this.start();
    }
  }

  debounce(fn, ms) {
    let t;
    return (...args) => {
      clearTimeout(t);
      t = setTimeout(() => fn(...args), ms);
    };
  }

  resize() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    // Choose a crisp pixel scale (~4px on desktop, ~3-4px on mobile) capped to keep fill rate tiny
    const pixelSize = vw < 600 ? 3.5 : 4.5;
    this.W = Math.max(140, Math.min(340, Math.round(vw / pixelSize)));
    this.H = Math.max(140, Math.min(220, Math.round(vh / pixelSize)));
    this.canvas.width = this.W;
    this.canvas.height = this.H;
    this.ctx.imageSmoothingEnabled = false;
  }

  initSceneObjects() {
    const { W, H } = this;

    // Twinkling stars
    const starCount = Math.floor((W * H) / 720);
    this.stars = Array.from({ length: starCount }, () => ({
      x: Math.floor(Math.random() * W),
      y: Math.floor(Math.random() * (H * 0.68)),
      phase: Math.random() * Math.PI * 2,
      speed: 0.04 + Math.random() * 0.06,
      big: Math.random() < 0.16,
      tint: Math.random() < 0.25 ? '#ffe599' : Math.random() < 0.2 ? '#a5e6ff' : '#ffffff',
    }));

    // Multi-layer pixel clouds (layer 0 = far, 1 = mid, 2 = near)
    this.clouds = [];
    const cloudConfigs = [
      { count: 4, layer: 0, speed: 0.05, yMin: 0.2, yMax: 0.56, scale: 0.8 },
      { count: 5, layer: 1, speed: 0.11, yMin: 0.12, yMax: 0.64, scale: 1.0 },
      { count: 3, layer: 2, speed: 0.18, yMin: 0.45, yMax: 0.78, scale: 1.25 },
    ];
    cloudConfigs.forEach((cfg) => {
      for (let i = 0; i < cfg.count; i++) {
        this.clouds.push({
          x: (i / cfg.count) * (W + 40) + Math.random() * 25 - 20,
          y: Math.floor(H * (cfg.yMin + Math.random() * (cfg.yMax - cfg.yMin))),
          w: Math.floor((22 + Math.random() * 20) * cfg.scale),
          h: Math.floor((7 + Math.random() * 4) * cfg.scale),
          speed: cfg.speed * (0.85 + Math.random() * 0.3),
          layer: cfg.layer,
          variant: Math.floor(Math.random() * 3),
        });
      }
    });

    // Floating night lights / sky lanterns & glowing orbs
    this.lanterns = Array.from({ length: 18 }, (_, i) => ({
      x: Math.random() * W,
      y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.08,
      vy: -(0.08 + Math.random() * 0.14),
      wobble: Math.random() * Math.PI * 2,
      size: i % 4 === 0 ? 2 : 1,
      color: i % 5 === 0 ? '#80ffdb' : i % 3 === 0 ? '#ff9e64' : '#ffd166',
    }));

    // Daytime tiny pixel birds
    this.birds = Array.from({ length: 3 }, (_, i) => ({
      x: (i * W) / 3 + Math.random() * 20,
      y: Math.floor(H * (0.18 + Math.random() * 0.28)),
      speed: 0.25 + Math.random() * 0.12,
      phase: i * 2,
    }));

    // Distant cozy pixel skyline at the bottom edge
    this.buildings = [];
    let bx = 0;
    while (bx < W) {
      const bw = 7 + Math.floor(Math.random() * 11);
      const bh = 6 + Math.floor(Math.random() * 14);
      const windows = [];
      for (let wy = 2; wy < bh - 2; wy += 3) {
        for (let wx = 2; wx < bw - 2; wx += 3) {
          if (Math.random() < 0.58) {
            windows.push({
              x: wx,
              y: wy,
              flicker: Math.random() * 100,
              color: Math.random() < 0.18 ? '#80ffdb' : Math.random() < 0.25 ? '#ff9e64' : '#ffd166',
            });
          }
        }
      }
      this.buildings.push({ x: bx, w: bw, h: bh, windows });
      bx += bw - 1;
    }
  }

  setMode(mode) {
    this.mode = mode;
    const nextTheme = mode === 'auto' ? getThemeForHour(new Date().getHours()) : mode;
    this.applyTheme(nextTheme);
  }

  setEcoMode(enabled) {
    this.ecoMode = enabled;
    if (enabled) {
      this.stop();
      this.renderFrame();
    } else {
      this.start();
    }
  }

  applyTheme(theme, silent = false) {
    this.theme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    this.renderFrame();
    if (!silent && typeof this.onThemeChange === 'function') {
      this.onThemeChange(theme, this.mode);
    }
  }

  spawnSparkle(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * this.W;
    const y = ((clientY - rect.top) / rect.height) * this.H;
    const colors = ['#fff3b0', '#ffd166', '#9be7ff', '#ffb3c6', '#ffffff'];
    for (let i = 0; i < 6; i++) {
      const angle = (Math.PI * 2 * i) / 6 + Math.random() * 0.4;
      const spd = 0.25 + Math.random() * 0.45;
      this.sparkles.push({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 0.15,
        life: 16 + Math.floor(Math.random() * 10),
        color: colors[i % colors.length],
      });
    }
    if (this.ecoMode) {
      this.renderFrame();
    }
  }

  start() {
    if (this.rafId !== null) return;
    this.lastFrameTime = performance.now();
    const loop = (now) => {
      this.rafId = requestAnimationFrame(loop);
      if (now - this.lastFrameTime >= this.frameInterval) {
        this.lastFrameTime = now - ((now - this.lastFrameTime) % this.frameInterval);
        this.update();
        this.renderFrame();
      }
    };
    this.rafId = requestAnimationFrame(loop);
  }

  stop() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  update() {
    this.tick++;
    const { W, H } = this;

    // Drift clouds
    for (let i = 0; i < this.clouds.length; i++) {
      const c = this.clouds[i];
      c.x += c.speed;
      if (c.x - 10 > W) {
        c.x = -c.w - 10;
      }
    }

    // Float night lights / lanterns
    const pal = SKY_PALETTES[this.theme];
    for (let i = 0; i < pal.lanternCount; i++) {
      const l = this.lanterns[i];
      l.wobble += 0.06;
      l.x += l.vx + Math.sin(l.wobble) * 0.09;
      l.y += l.vy;
      if (l.y < -6) {
        l.y = H - 8;
        l.x = Math.random() * W;
      }
      if (l.x < -4) l.x = W + 3;
      if (l.x > W + 4) l.x = -3;
    }

    // Birds in daytime
    if (this.theme === 'day') {
      for (const b of this.birds) {
        b.x += b.speed;
        b.phase += 0.22;
        if (b.x > W + 10) {
          b.x = -10;
          b.y = Math.floor(H * (0.14 + Math.random() * 0.32));
        }
      }
    }

    // Occasional shooting star at night/dusk
    if (pal.starAlpha > 0.5) {
      if (!this.shootingStar && Math.random() < 0.008) {
        this.shootingStar = {
          x: Math.floor(W * (0.2 + Math.random() * 0.7)),
          y: Math.floor(H * (0.05 + Math.random() * 0.22)),
          vx: -1.8 - Math.random() * 0.8,
          vy: 0.7 + Math.random() * 0.4,
          life: 20,
        };
      } else if (this.shootingStar) {
        this.shootingStar.x += this.shootingStar.vx;
        this.shootingStar.y += this.shootingStar.vy;
        this.shootingStar.life--;
        if (this.shootingStar.life <= 0) this.shootingStar = null;
      }
    } else {
      this.shootingStar = null;
    }

    // Interactive click sparkles
    for (let i = this.sparkles.length - 1; i >= 0; i--) {
      const s = this.sparkles[i];
      s.x += s.vx;
      s.y += s.vy;
      s.life--;
      if (s.life <= 0) this.sparkles.splice(i, 1);
    }
  }

  drawCloudSprite(c, pal) {
    const ctx = this.ctx;
    const x = Math.round(c.x);
    const y = Math.round(c.y);
    const w = c.w;
    const h = c.h;

    if (c.layer === 0) {
      ctx.fillStyle = pal.farCloud;
      ctx.fillRect(x + 3, y, w - 6, h);
      ctx.fillRect(x, y + 2, w, h - 2);
      ctx.fillRect(x + Math.floor(w * 0.25), y - 2, Math.floor(w * 0.45), 3);
      return;
    }

    // Pixel puffy cloud with crisp 3-tone shading
    const bump1W = Math.floor(w * 0.42);
    const bump2W = Math.floor(w * 0.34);

    // Base shadow bottom
    ctx.fillStyle = pal.cloudShade;
    ctx.fillRect(x + 2, y + h - 2, w - 4, 3);

    // Mid body
    ctx.fillStyle = pal.cloudMid;
    ctx.fillRect(x, y + 2, w, h - 3);
    ctx.fillRect(x + 2, y, w - 4, h - 1);
    ctx.fillRect(x + Math.floor(w * 0.18), y - 3, bump1W, 4);
    ctx.fillRect(x + Math.floor(w * 0.52), y - 2, bump2W, 3);

    // Top sunlit / moonlit highlight
    ctx.fillStyle = pal.cloudTop;
    ctx.fillRect(x + Math.floor(w * 0.2), y - 3, bump1W - 2, 2);
    ctx.fillRect(x + Math.floor(w * 0.54), y - 2, bump2W - 2, 1);
    ctx.fillRect(x + 3, y + 1, Math.floor(w * 0.6), 2);
  }

  renderFrame() {
    const { ctx, W, H } = this;
    const pal = SKY_PALETTES[this.theme];

    // 1. Dithered pixel sky bands
    const bands = pal.bands;
    const bandH = Math.ceil(H / bands.length);
    for (let i = 0; i < bands.length; i++) {
      const y0 = i * bandH;
      ctx.fillStyle = bands[i];
      ctx.fillRect(0, y0, W, bandH + 1);

      // Authentic 2px pixel dithering seam into next band
      if (i < bands.length - 1) {
        const seamY = y0 + bandH - 2;
        ctx.fillStyle = bands[i + 1];
        for (let dx = 0; dx < W; dx += 4) {
          ctx.fillRect(dx, seamY, 2, 1);
          ctx.fillRect(dx + 2, seamY + 1, 2, 1);
        }
      }
    }

    // 2. Twinkling stars
    if (pal.starAlpha > 0) {
      for (const s of this.stars) {
        const twinkle = 0.45 + 0.55 * Math.sin(this.tick * s.speed + s.phase);
        if (twinkle < 0.35) continue;
        ctx.globalAlpha = pal.starAlpha * twinkle;
        ctx.fillStyle = s.tint;
        ctx.fillRect(s.x, s.y, 1, 1);
        if (s.big && twinkle > 0.78) {
          ctx.fillRect(s.x - 1, s.y, 3, 1);
          ctx.fillRect(s.x, s.y - 1, 1, 3);
        }
      }
      ctx.globalAlpha = 1;
    }

    // Shooting star
    if (this.shootingStar) {
      const ss = this.shootingStar;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(Math.round(ss.x), Math.round(ss.y), 2, 1);
      ctx.fillStyle = 'rgba(255, 240, 180, 0.7)';
      ctx.fillRect(Math.round(ss.x - ss.vx), Math.round(ss.y - ss.vy), 2, 1);
      ctx.fillStyle = 'rgba(155, 231, 255, 0.35)';
      ctx.fillRect(Math.round(ss.x - ss.vx * 2), Math.round(ss.y - ss.vy * 2), 2, 1);
    }

    // 3. Pixel Sun or Crescent Moon
    const cx = Math.floor(W * (this.theme === 'dawn' ? 0.76 : this.theme === 'dusk' ? 0.22 : 0.8));
    const cy = Math.floor(
      H * (this.theme === 'dawn' ? 0.34 : this.theme === 'dusk' ? 0.38 : this.theme === 'day' ? 0.18 : 0.19)
    );
    const r = this.theme === 'night' ? 8 : 9;

    // Pixelated outer halo
    ctx.fillStyle = pal.celestialGlow;
    ctx.fillRect(cx - r - 4, cy - r - 1, (r + 4) * 2, (r + 1) * 2);
    ctx.fillRect(cx - r - 1, cy - r - 4, (r + 1) * 2, (r + 4) * 2);

    // Main disc
    ctx.fillStyle = pal.celestial;
    ctx.fillRect(cx - r + 2, cy - r, (r - 2) * 2, r * 2);
    ctx.fillRect(cx - r, cy - r + 2, r * 2, (r - 2) * 2);

    if (this.theme === 'night') {
      // Crescent shadow cutout using upper sky band
      ctx.fillStyle = bands[0];
      ctx.fillRect(cx - 2, cy - r + 1, r, r * 2 - 4);
      ctx.fillRect(cx, cy - r, r, r * 2 - 2);
    }

    // 4. Far & mid clouds
    for (const c of this.clouds) {
      if (c.layer < 2) this.drawCloudSprite(c, pal);
    }

    // 5. Daytime pixel birds
    if (this.theme === 'day') {
      ctx.fillStyle = '#254a85';
      for (const b of this.birds) {
        const bx = Math.round(b.x);
        const by = Math.round(b.y);
        const flap = Math.sin(b.phase) > 0 ? -1 : 1;
        ctx.fillRect(bx, by, 1, 1);
        ctx.fillRect(bx - 2, by + flap, 2, 1);
        ctx.fillRect(bx + 1, by + flap, 2, 1);
      }
    }

    // 6. Floating glowing night lights / sky lanterns
    for (let i = 0; i < pal.lanternCount; i++) {
      const l = this.lanterns[i];
      const lx = Math.round(l.x);
      const ly = Math.round(l.y);
      const pulse = 0.65 + 0.35 * Math.sin(this.tick * 0.12 + l.wobble);

      // Soft pixel halo
      ctx.globalAlpha = 0.25 * pulse;
      ctx.fillStyle = l.color;
      ctx.fillRect(lx - 2, ly - 2, l.size + 4, l.size + 4);
      // Warm core
      ctx.globalAlpha = 0.95 * pulse;
      ctx.fillRect(lx, ly, l.size, l.size + 1);
      ctx.fillStyle = '#fffef0';
      ctx.fillRect(lx, ly, 1, 1);
    }
    ctx.globalAlpha = 1;

    // 7. Near fluffy clouds
    for (const c of this.clouds) {
      if (c.layer === 2) this.drawCloudSprite(c, pal);
    }

    // 8. Distant pixel horizon / cozy skyline with night-light windows
    ctx.fillStyle = pal.horizon;
    for (const b of this.buildings) {
      const by = H - b.h;
      ctx.fillRect(b.x, by, b.w, b.h);
      if (pal.horizonLight) {
        for (const w of b.windows) {
          const on = Math.sin(this.tick * 0.03 + w.flicker) > -0.75;
          if (!on) continue;
          ctx.fillStyle = w.color;
          ctx.fillRect(b.x + w.x, by + w.y, 1, 2);
        }
        ctx.fillStyle = pal.horizon;
      }
    }

    // 9. Interactive click/tap sky sparkles
    for (const s of this.sparkles) {
      ctx.globalAlpha = Math.min(1, s.life / 12);
      ctx.fillStyle = s.color;
      ctx.fillRect(Math.round(s.x), Math.round(s.y), 2, 2);
    }
    ctx.globalAlpha = 1;
  }
}
