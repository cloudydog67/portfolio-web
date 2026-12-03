/**
 * CLOUDY DRIFT — Lightweight Pixel Sky Mini-Game
 * ----------------------------------------------
 * Logical resolution: 320x200 scaled crisp via CSS image-rendering: pixelated.
 * Automatically matches the active time-of-day sky palette, saves Best Score,
 * synthesizes 0 KB retro chiptune SFX via Web Audio API, and auto-pauses
 * when scrolled offscreen so phones stay cool and lag-free.
 */

import { SKY_PALETTES } from './sky.js';

const W = 320;
const H = 200;
const BEST_KEY = 'cloudy_drift_best_v1';

class RetroSound {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  ensure() {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  beep(freq, duration = 0.08, type = 'square', gainVal = 0.06, slideTo = null) {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  playCollect(isLantern) {
    if (isLantern) {
      this.beep(587, 0.07, 'square', 0.055);
      setTimeout(() => this.beep(880, 0.08, 'square', 0.055), 55);
      setTimeout(() => this.beep(1175, 0.12, 'triangle', 0.06), 115);
    } else {
      this.beep(660, 0.07, 'triangle', 0.06, 990);
    }
  }

  playHit() {
    this.beep(220, 0.18, 'sawtooth', 0.06, 85);
  }

  playStart() {
    this.beep(440, 0.06, 'square', 0.05);
    setTimeout(() => this.beep(660, 0.08, 'square', 0.05), 65);
  }
}

export class CloudyDriftGame {
  constructor(elements) {
    this.canvas = elements.canvas;
    this.ctx = this.canvas.getContext('2d', { alpha: false });
    this.ctx.imageSmoothingEnabled = false;

    this.scoreEl = elements.scoreEl;
    this.bestEl = elements.bestEl;
    this.comboEl = elements.comboEl;
    this.overlay = elements.overlay;
    this.overlayTitle = elements.overlayTitle;
    this.overlaySub = elements.overlaySub;
    this.startBtn = elements.startBtn;
    this.pauseBtn = elements.pauseBtn;
    this.sfxBtn = elements.sfxBtn;
    this.boostBtn = elements.boostBtn;

    this.sfx = new RetroSound();
    this.theme = 'night';
    this.state = 'idle'; // 'idle' | 'playing' | 'paused' | 'gameover'
    this.holding = false;
    this.rafId = null;
    this.lastTime = 0;

    this.score = 0;
    this.best = Number(localStorage.getItem(BEST_KEY) || 0);
    this.combo = 1;
    this.streak = 0;
    this.speed = 1.65;
    this.elapsed = 0;

    this.player = { x: 54, y: H * 0.45, vy: 0, w: 16, h: 12 };
    this.orbs = [];
    this.storms = [];
    this.particles = [];
    this.popups = [];
    this.bgClouds = Array.from({ length: 6 }, (_, i) => ({
      x: i * 62 + Math.random() * 20,
      y: 20 + Math.random() * 140,
      w: 24 + Math.floor(Math.random() * 22),
      spd: 0.35 + Math.random() * 0.4,
    }));
    this.bgStars = Array.from({ length: 24 }, () => ({
      x: Math.floor(Math.random() * W),
      y: Math.floor(Math.random() * (H - 35)),
      phase: Math.random() * 6.28,
    }));

    this.spawnOrbTimer = 0.6;
    this.spawnStormTimer = 1.6;
    this.trailTimer = 0;

    this.bestEl.textContent = String(this.best);
    this.bindEvents();
    this.render();
  }

  setTheme(theme) {
    this.theme = theme;
    if (this.state !== 'playing') {
      this.render();
    }
  }

  bindEvents() {
    const startHold = (e) => {
      if (e) e.preventDefault();
      if (this.state === 'idle' || this.state === 'gameover') {
        this.start();
      }
      this.holding = true;
    };

    const endHold = () => {
      this.holding = false;
    };

    // Canvas pointer controls (works identically for touch + mouse)
    this.canvas.addEventListener('pointerdown', startHold);
    window.addEventListener('pointerup', endHold);
    window.addEventListener('pointercancel', endHold);

    // Dedicated mobile boost button
    this.boostBtn.addEventListener('pointerdown', startHold);
    this.boostBtn.addEventListener('pointerup', endHold);
    this.boostBtn.addEventListener('pointerleave', endHold);
    this.boostBtn.addEventListener('pointercancel', endHold);

    // Keyboard controls
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        // Only hijack Space when game is playing or canvas/section is focused
        if (this.state === 'playing') {
          e.preventDefault();
          this.holding = true;
        }
      } else if (e.code === 'KeyP' && (this.state === 'playing' || this.state === 'paused')) {
        this.togglePause();
      }
    });

    window.addEventListener('keyup', (e) => {
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        this.holding = false;
      }
    });

    this.startBtn.addEventListener('click', () => this.start());
    this.pauseBtn.addEventListener('click', () => this.togglePause());

    this.sfxBtn.addEventListener('click', () => {
      this.sfx.enabled = !this.sfx.enabled;
      this.sfxBtn.textContent = this.sfx.enabled ? 'SFX:ON' : 'SFX:OFF';
      this.sfxBtn.setAttribute('aria-pressed', String(this.sfx.enabled));
    });

    // Auto-pause when scrolled offscreen or tab hidden
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && this.state === 'playing') {
        this.pause();
      }
    });

    if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver(
        (entries) => {
          if (!entries[0].isIntersecting && this.state === 'playing') {
            this.pause();
          }
        },
        { threshold: 0.1 }
      );
      obs.observe(this.canvas);
    }
  }

  start() {
    this.score = 0;
    this.combo = 1;
    this.streak = 0;
    this.speed = 1.65;
    this.elapsed = 0;
    this.player.y = H * 0.45;
    this.player.vy = -0.6;
    this.orbs = [];
    this.storms = [];
    this.particles = [];
    this.popups = [];
    this.spawnOrbTimer = 0.4;
    this.spawnStormTimer = 1.4;
    this.holding = false;

    this.state = 'playing';
    this.overlay.hidden = true;
    this.pauseBtn.textContent = 'PAUSE';
    this.updateHUD();
    this.sfx.playStart();

    this.lastTime = performance.now();
    this.loop(this.lastTime);
  }

  pause() {
    if (this.state !== 'playing') return;
    this.state = 'paused';
    this.holding = false;
    cancelAnimationFrame(this.rafId);
    this.pauseBtn.textContent = 'RESUME';
    this.overlayTitle.textContent = 'PAUSED';
    this.overlaySub.textContent = 'Take a breather among the clouds.';
    this.startBtn.textContent = 'RESUME ▶';
    this.overlay.hidden = false;
  }

  resume() {
    if (this.state !== 'paused') return;
    this.state = 'playing';
    this.overlay.hidden = true;
    this.pauseBtn.textContent = 'PAUSE';
    this.lastTime = performance.now();
    this.loop(this.lastTime);
  }

  togglePause() {
    if (this.state === 'playing') this.pause();
    else if (this.state === 'paused') this.resume();
    else this.start();
  }

  gameOver() {
    this.state = 'gameover';
    this.holding = false;
    cancelAnimationFrame(this.rafId);
    this.sfx.playHit();

    if (this.score > this.best) {
      this.best = this.score;
      localStorage.setItem(BEST_KEY, String(this.best));
    }
    this.updateHUD();
    this.render();

    this.overlayTitle.textContent = 'ZAPPED BY STORM!';
    this.overlaySub.textContent = `You gathered ${this.score} starlight pts (Best: ${this.best}). Ready for another drift?`;
    this.startBtn.textContent = 'FLY AGAIN ▶';
    this.overlay.hidden = false;
  }

  updateHUD() {
    this.scoreEl.textContent = String(this.score);
    this.bestEl.textContent = String(this.best);
    if (this.combo > 1) {
      this.comboEl.hidden = false;
      this.comboEl.textContent = `x${this.combo}`;
    } else {
      this.comboEl.hidden = true;
    }
  }

  loop(now) {
    if (this.state !== 'playing') return;
    this.rafId = requestAnimationFrame((t) => this.loop(t));
    // Cap delta time so tab switches never cause physics jumps
    const dt = Math.min(0.05, (now - this.lastTime) / 1000);
    this.lastTime = now;
    this.update(dt);
    this.render();
  }

  spawnParticles(x, y, color, count = 8) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 24 + Math.random() * 55;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 0.35 + Math.random() * 0.25,
        maxLife: 0.6,
        color,
      });
    }
  }

  update(dt) {
    this.elapsed += dt;
    const step = dt * 60;

    // Gradual cozy difficulty curve
    this.speed = Math.min(3.3, 1.65 + this.elapsed * 0.022);

    // Player physics
    const accel = this.holding ? -0.27 : 0.19;
    this.player.vy = Math.max(-3.0, Math.min(3.1, this.player.vy + accel * step));
    this.player.y += this.player.vy * step;

    // Soft sky ceiling & cloud floor boundaries
    if (this.player.y < 10) {
      this.player.y = 10;
      this.player.vy = 0.2;
    } else if (this.player.y > H - 24) {
      this.player.y = H - 24;
      this.player.vy = -0.5;
    }

    // Puff trail behind Cloudy Dog
    this.trailTimer -= dt;
    if (this.trailTimer <= 0) {
      this.trailTimer = this.holding ? 0.06 : 0.14;
      this.particles.push({
        x: this.player.x - 2,
        y: this.player.y + 7 + (Math.random() * 3 - 1.5),
        vx: -25,
        vy: Math.random() * 8 - 4,
        life: 0.3,
        maxLife: 0.3,
        color: this.holding ? '#fff3b0' : 'rgba(255,255,255,0.8)',
      });
    }

    // Parallax bg clouds
    for (const c of this.bgClouds) {
      c.x -= c.spd * step * (this.speed * 0.55);
      if (c.x + c.w < -6) {
        c.x = W + 8;
        c.y = 16 + Math.random() * (H - 48);
      }
    }

    // Spawn night-light orbs & golden lanterns
    this.spawnOrbTimer -= dt;
    if (this.spawnOrbTimer <= 0) {
      this.spawnOrbTimer = Math.max(0.55, 1.1 - this.elapsed * 0.008);
      const isLantern = Math.random() < 0.22;
      this.orbs.push({
        x: W + 12,
        y: 22 + Math.random() * (H - 52),
        isLantern,
        bob: Math.random() * Math.PI * 2,
      });
    }

    // Spawn storm clouds
    this.spawnStormTimer -= dt;
    if (this.spawnStormTimer <= 0) {
      this.spawnStormTimer = Math.max(0.85, 1.85 - this.elapsed * 0.015);
      this.storms.push({
        x: W + 24,
        y: 18 + Math.random() * (H - 50),
        w: 26,
        h: 14,
        spd: this.speed * (0.95 + Math.random() * 0.25),
        zapPhase: Math.random() * 6.28,
      });
    }

    const pxCenter = this.player.x + 8;
    const pyCenter = this.player.y + 6;

    // Update orbs & check collection
    for (let i = this.orbs.length - 1; i >= 0; i--) {
      const o = this.orbs[i];
      o.x -= this.speed * 0.92 * step;
      o.bob += dt * 4;
      const oy = o.y + Math.sin(o.bob) * 3;

      const dx = pxCenter - o.x;
      const dy = pyCenter - oy;
      if (dx * dx + dy * dy < 15 * 15) {
        this.streak++;
        this.combo = Math.min(5, 1 + Math.floor(this.streak / 3));
        const pts = (o.isLantern ? 50 : 10) * this.combo;
        this.score += pts;
        this.sfx.playCollect(o.isLantern);
        this.spawnParticles(o.x, oy, o.isLantern ? '#ff9e64' : '#ffe66d', o.isLantern ? 12 : 7);
        this.popups.push({ x: o.x, y: oy - 4, text: `+${pts}`, life: 0.65, color: o.isLantern ? '#ffb703' : '#fff3b0' });
        this.orbs.splice(i, 1);
        this.updateHUD();
        continue;
      }

      if (o.x < -14) {
        this.orbs.splice(i, 1);
        this.streak = 0;
        this.combo = 1;
        this.updateHUD();
      }
    }

    // Update storm clouds & collision (forgiving hitbox)
    for (let i = this.storms.length - 1; i >= 0; i--) {
      const st = this.storms[i];
      st.x -= st.spd * step;
      st.zapPhase += dt * 8;

      const hitX = pxCenter > st.x + 3 && pxCenter < st.x + st.w - 3;
      const hitY = pyCenter > st.y + 2 && pyCenter < st.y + st.h - 1;
      if (hitX && hitY) {
        this.spawnParticles(pxCenter, pyCenter, '#ff758f', 14);
        this.gameOver();
        return;
      }

      if (st.x + st.w < -10) {
        this.storms.splice(i, 1);
      }
    }

    // Update particles & floating score popups
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }

    for (let i = this.popups.length - 1; i >= 0; i--) {
      const pop = this.popups[i];
      pop.y -= 18 * dt;
      pop.life -= dt;
      if (pop.life <= 0) this.popups.splice(i, 1);
    }
  }

  drawCloudyPup(x, y) {
    const ctx = this.ctx;
    const rx = Math.round(x);
    const ry = Math.round(y);
    const flap = this.holding ? -1 : 0;

    // Outline
    ctx.fillStyle = '#141a38';
    ctx.fillRect(rx + 2, ry, 12, 11);
    ctx.fillRect(rx, ry + 3, 16, 7);
    // Fluffy white body
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(rx + 3, ry + 1, 10, 9);
    ctx.fillRect(rx + 1, ry + 4, 14, 5);
    // Ear
    ctx.fillStyle = '#cfe5ff';
    ctx.fillRect(rx + 4, ry + 2 + flap, 3, 3);
    // Cute scarf fluttering
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(rx + 2, ry + 8, 9, 2);
    ctx.fillRect(rx - 2, ry + 8 - flap, 4, 2);
    // Eye & smile
    ctx.fillStyle = '#141a38';
    ctx.fillRect(rx + 11, ry + 4, 2, 2);
    ctx.fillStyle = '#ff9eb5';
    ctx.fillRect(rx + 9, ry + 6, 2, 1);
  }

  drawStormCloud(st) {
    const ctx = this.ctx;
    const x = Math.round(st.x);
    const y = Math.round(st.y);

    // Dark thundercloud body
    ctx.fillStyle = '#17132c';
    ctx.fillRect(x + 4, y, st.w - 8, st.h);
    ctx.fillRect(x, y + 4, st.w, st.h - 4);
    ctx.fillStyle = '#3c3163';
    ctx.fillRect(x + 5, y + 1, st.w - 10, st.h - 3);
    ctx.fillRect(x + 2, y + 5, st.w - 4, st.h - 6);
    // Grumpy eyes
    ctx.fillStyle = '#ff758f';
    ctx.fillRect(x + 8, y + 7, 3, 2);
    ctx.fillRect(x + 15, y + 7, 3, 2);
    // Flickering yellow lightning spark underneath
    if (Math.sin(st.zapPhase) > 0.2) {
      ctx.fillStyle = '#ffe66d';
      ctx.fillRect(x + 12, y + st.h, 2, 3);
      ctx.fillRect(x + 10, y + st.h + 2, 3, 2);
    }
  }

  render() {
    const ctx = this.ctx;
    const pal = SKY_PALETTES[this.theme] || SKY_PALETTES.night;

    // 1. Sky bands matching active time of day
    const bandH = Math.ceil(H / pal.bands.length);
    for (let i = 0; i < pal.bands.length; i++) {
      ctx.fillStyle = pal.bands[i];
      ctx.fillRect(0, i * bandH, W, bandH + 1);
    }

    // 2. Stars at dusk/night/dawn
    if (pal.starAlpha > 0) {
      ctx.fillStyle = '#fff9d6';
      for (const s of this.bgStars) {
        const a = pal.starAlpha * (0.5 + 0.5 * Math.sin(this.elapsed * 3 + s.phase));
        ctx.globalAlpha = a;
        ctx.fillRect(s.x, s.y, 1, 1);
      }
      ctx.globalAlpha = 1;
    }

    // 3. Soft drifting bg clouds
    for (const c of this.bgClouds) {
      const cx = Math.round(c.x);
      const cy = Math.round(c.y);
      ctx.fillStyle = pal.farCloud;
      ctx.fillRect(cx + 3, cy, c.w - 6, 7);
      ctx.fillRect(cx, cy + 2, c.w, 5);
    }

    // 4. Collectibles (glowing night-light orbs & golden lanterns)
    for (const o of this.orbs) {
      const ox = Math.round(o.x);
      const oy = Math.round(o.y + Math.sin(o.bob) * 3);
      if (o.isLantern) {
        ctx.fillStyle = 'rgba(255, 190, 90, 0.28)';
        ctx.fillRect(ox - 5, oy - 6, 11, 13);
        ctx.fillStyle = '#ff8c42';
        ctx.fillRect(ox - 3, oy - 4, 7, 9);
        ctx.fillStyle = '#ffe66d';
        ctx.fillRect(ox - 2, oy - 2, 5, 5);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(ox - 1, oy, 3, 2);
      } else {
        ctx.fillStyle = 'rgba(255, 235, 130, 0.28)';
        ctx.fillRect(ox - 4, oy - 4, 9, 9);
        ctx.fillStyle = '#ffd166';
        ctx.fillRect(ox - 2, oy - 2, 5, 5);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(ox - 1, oy - 1, 3, 3);
      }
    }

    // 5. Storm clouds
    for (const st of this.storms) {
      this.drawStormCloud(st);
    }

    // 6. Particles
    for (const p of this.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), 2, 2);
    }
    ctx.globalAlpha = 1;

    // 7. Player: Cloudy Dog
    this.drawCloudyPup(this.player.x, this.player.y);

    // 8. Floating score popups
    ctx.font = 'bold 8px monospace';
    for (const pop of this.popups) {
      ctx.globalAlpha = Math.min(1, pop.life * 2);
      ctx.fillStyle = '#0c1026';
      ctx.fillText(pop.text, Math.round(pop.x) + 1, Math.round(pop.y) + 1);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, Math.round(pop.x), Math.round(pop.y));
    }
    ctx.globalAlpha = 1;

    // 9. Soft cloud floor band
    ctx.fillStyle = pal.cloudShade;
    ctx.fillRect(0, H - 6, W, 6);
    ctx.fillStyle = pal.cloudTop;
    for (let fx = 0; fx < W; fx += 18) {
      ctx.fillRect(fx, H - 8, 12, 3);
    }
  }
}
