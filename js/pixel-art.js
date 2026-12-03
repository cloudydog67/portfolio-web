/**
 * Procedural Crisp Pixel-Art Renderer
 * Draws the animated Cloudy Dog mascot & lightweight 64x40 pixel-art previews
 * directly onto tiny canvases (0 KB external images, instant load on mobile).
 */

function px(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function drawStar(ctx, x, y, color, big = false) {
  px(ctx, x, y, 1, 1, color);
  if (big) {
    px(ctx, x - 1, y, 1, 1, color);
    px(ctx, x + 1, y, 1, 1, color);
    px(ctx, x, y - 1, 1, 1, color);
    px(ctx, x, y + 1, 1, 1, color);
  }
}

function drawMiniCloud(ctx, x, y, color, shade) {
  px(ctx, x + 2, y, 6, 2, color);
  px(ctx, x, y + 2, 11, 3, color);
  px(ctx, x + 1, y + 4, 9, 1, shade);
}

/**
 * Animated Hero Mascot: Cloudy Dog (32x32 logical pixels)
 */
export function drawCloudyMascot(canvas, frame = 0, theme = 'night') {
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, 32, 32);

  const bob = frame % 2 === 0 ? 0 : 1;
  const blink = frame % 8 === 7;
  const isNight = theme === 'night' || theme === 'dusk';

  // Soft pixel glow behind mascot at night/dusk
  if (isNight) {
    px(ctx, 8, 6 + bob, 16, 16, 'rgba(255, 224, 130, 0.14)');
    px(ctx, 10, 4 + bob, 12, 20, 'rgba(255, 224, 130, 0.1)');
  }

  // Orbiting little pixel stars/sparkles
  const starA = frame % 2 === 0 ? '#ffe58f' : '#ffffff';
  const starB = frame % 2 === 0 ? '#9be7ff' : '#ffd166';
  drawStar(ctx, 4, 6 + (1 - bob), starA, frame % 4 < 2);
  drawStar(ctx, 27, 8 + bob, starB, frame % 4 >= 2);
  drawStar(ctx, 26, 23 - bob, '#ffb3c6', false);

  const outline = '#1b2240';
  const fur = theme === 'dawn' ? '#fff4f0' : theme === 'dusk' ? '#fff0e0' : '#ffffff';
  const shade = theme === 'night' ? '#b8d0f8' : theme === 'dusk' ? '#e8c4d8' : '#cfe5ff';
  const blush = '#ff9eb5';
  const scarf = theme === 'night' ? '#ffd166' : theme === 'day' ? '#ff7b7b' : '#ffb86c';

  const y = 7 + bob;

  // Outline silhouette of fluffy cloud pup
  px(ctx, 9, y + 1, 14, 14, outline);
  px(ctx, 7, y + 4, 18, 10, outline);
  px(ctx, 6, y + 6, 20, 7, outline);
  // Floppy pixel ears
  px(ctx, 7, y + 2, 4, 6, outline);
  px(ctx, 21, y + 2, 4, 6, outline);
  // Little puff tail
  px(ctx, 24, y + 9 - bob, 3, 3, outline);

  // Main cloud-fur body fill
  px(ctx, 10, y + 2, 12, 12, fur);
  px(ctx, 8, y + 5, 16, 8, fur);
  px(ctx, 7, y + 7, 18, 5, fur);

  // Ears inner
  px(ctx, 8, y + 3, 2, 4, shade);
  px(ctx, 22, y + 3, 2, 4, shade);

  // Tail puff
  px(ctx, 25, y + 10 - bob, 1, 1, fur);

  // Bottom cloud shading
  px(ctx, 8, y + 12, 16, 2, shade);
  px(ctx, 10, y + 13, 12, 1, shade);

  // Cute cozy scarf / collar
  px(ctx, 10, y + 12, 12, 2, scarf);
  px(ctx, 19, y + 13, 2, 3, scarf);

  // Face: eyes, nose, blush
  if (blink) {
    px(ctx, 11, y + 7, 2, 1, outline);
    px(ctx, 19, y + 7, 2, 1, outline);
  } else {
    px(ctx, 11, y + 6, 2, 2, outline);
    px(ctx, 19, y + 6, 2, 2, outline);
    // Tiny eye highlights
    px(ctx, 11, y + 6, 1, 1, '#ffffff');
    px(ctx, 19, y + 6, 1, 1, '#ffffff');
  }
  // Tiny nose + happy smile
  px(ctx, 15, y + 8, 2, 1, outline);
  px(ctx, 14, y + 9, 1, 1, outline);
  px(ctx, 17, y + 9, 1, 1, outline);
  px(ctx, 15, y + 10, 2, 1, outline);
  // Rosy cheeks
  px(ctx, 9, y + 8, 2, 1, blush);
  px(ctx, 21, y + 8, 2, 1, blush);

  // Little night-light star charm floating on head at night
  if (isNight) {
    px(ctx, 15, y - 2, 2, 2, '#ffe066');
    px(ctx, 14, y - 1, 4, 1, '#fff3b0');
  }

  // Little soft shadow underneath
  px(ctx, 10, 26, 12, 2, 'rgba(15, 22, 50, 0.28)');
  px(ctx, 12, 27, 8, 1, 'rgba(15, 22, 50, 0.18)');
}

/**
 * Draws a crisp 64x40 pixel-art thumbnail for a portfolio card or lightbox
 */
export function renderPixelArtwork(canvas, artId) {
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const W = 64;
  const H = 40;
  ctx.clearRect(0, 0, W, H);

  switch (artId) {
    case 'tech-sky': {
      // Split 4-band time-of-day preview (dawn, day, dusk, night)
      const cols = [
        ['#3c2a6e', '#a95c8c', '#f4a28c', '#ffd6a5'],
        ['#2f7de1', '#5ca9f8', '#9bd5ff', '#ddf3ff'],
        ['#1f1c54', '#7a3372', '#d95b59', '#ffad5a'],
        ['#0a0f2c', '#15204d', '#223370', '#31498f'],
      ];
      for (let i = 0; i < 4; i++) {
        const x0 = i * 16;
        for (let b = 0; b < 4; b++) {
          px(ctx, x0, b * 10, 16, 10, cols[i][b]);
        }
        px(ctx, x0, 0, 1, H, 'rgba(0,0,0,0.2)');
      }
      // Sun / Moon dots
      px(ctx, 6, 22, 4, 4, '#ffe599');
      px(ctx, 22, 7, 5, 5, '#fff3b0');
      px(ctx, 38, 21, 5, 5, '#ff8e53');
      px(ctx, 54, 7, 5, 5, '#fff6cc');
      px(ctx, 56, 7, 3, 3, '#0a0f2c'); // crescent cut
      drawMiniCloud(ctx, 19, 18, '#ffffff', '#c7e3ff');
      drawStar(ctx, 51, 16, '#ffe58f', true);
      drawStar(ctx, 59, 20, '#9be7ff', false);
      // Glowing little city dots at bottom right
      for (let x = 49; x < 63; x += 3) {
        px(ctx, x, 33, 2, 7, '#090d20');
        px(ctx, x, 35, 1, 1, '#ffd166');
      }
      break;
    }

    case 'tech-synth': {
      px(ctx, 0, 0, W, H, '#141936');
      // Subtle pixel grid
      for (let x = 0; x < W; x += 8) px(ctx, x, 0, 1, H, '#1d244d');
      for (let y = 0; y < H; y += 8) px(ctx, 0, y, W, 1, '#1d244d');
      // Chiptune device body
      px(ctx, 8, 6, 48, 28, '#28325e');
      px(ctx, 9, 7, 46, 26, '#36437a');
      // Screen with glowing waveform
      px(ctx, 12, 10, 26, 11, '#0d142b');
      const wave = [16, 14, 12, 14, 17, 18, 15, 12, 13, 16, 17, 14];
      wave.forEach((wy, idx) => {
        px(ctx, 13 + idx * 2, wy, 2, 2, idx % 2 === 0 ? '#7bf1a8' : '#64dfdf');
      });
      // Glowing synth pads
      const padCols = ['#ff6b9d', '#ffd166', '#64dfdf', '#c77dff'];
      for (let i = 0; i < 4; i++) {
        px(ctx, 12 + i * 10, 24, 8, 6, padCols[i]);
        px(ctx, 13 + i * 10, 25, 6, 2, '#ffffff');
      }
      // Knobs
      px(ctx, 43, 11, 5, 5, '#ffd166');
      px(ctx, 45, 11, 1, 3, '#141936');
      px(ctx, 43, 17, 5, 4, '#ff9eb5');
      break;
    }

    case 'tech-notes': {
      px(ctx, 0, 0, W, H, '#1f2b52');
      drawMiniCloud(ctx, 4, 4, '#415a94', '#2e4170');
      drawMiniCloud(ctx, 46, 27, '#415a94', '#2e4170');
      // Pixel sticky notes
      px(ctx, 12, 8, 20, 22, '#ffe082');
      px(ctx, 12, 8, 20, 4, '#ffb74d');
      px(ctx, 15, 15, 13, 2, '#6d4c41');
      px(ctx, 15, 19, 10, 2, '#6d4c41');
      px(ctx, 15, 23, 12, 2, '#6d4c41');
      // Second note overlapping
      px(ctx, 30, 12, 22, 21, '#b3e5fc');
      px(ctx, 30, 12, 22, 4, '#4fc3f7');
      px(ctx, 33, 19, 15, 2, '#1e3a5f');
      px(ctx, 33, 23, 11, 2, '#1e3a5f');
      px(ctx, 33, 27, 13, 2, '#1e3a5f');
      drawStar(ctx, 56, 7, '#fff3b0', true);
      break;
    }

    case 'tech-sprite': {
      px(ctx, 0, 0, W, H, '#1a1f3d');
      // Checkerboard pixel editor canvas
      for (let y = 6; y < 34; y += 4) {
        for (let x = 10; x < 38; x += 4) {
          px(ctx, x, y, 4, 4, ((x + y) / 4) % 2 === 0 ? '#2c345e' : '#232a4f');
        }
      }
      // Pixel heart/cloud being drawn
      px(ctx, 18, 14, 12, 10, '#ffffff');
      px(ctx, 15, 17, 18, 7, '#ffffff');
      px(ctx, 16, 22, 16, 2, '#a8d5ff');
      px(ctx, 20, 18, 2, 2, '#1a1f3d');
      px(ctx, 26, 18, 2, 2, '#1a1f3d');
      px(ctx, 18, 20, 2, 1, '#ff9eb5');
      px(ctx, 28, 20, 2, 1, '#ff9eb5');
      // Palette sidebar
      const sw = ['#ffffff', '#ffd166', '#ff7b9c', '#64dfdf', '#9b5de5', '#4ea8de'];
      sw.forEach((c, i) => {
        px(ctx, 44 + (i % 2) * 7, 8 + Math.floor(i / 2) * 7, 5, 5, c);
      });
      // Tiny pencil cursor
      px(ctx, 32, 11, 3, 3, '#ffd166');
      px(ctx, 30, 14, 2, 2, '#ff7b9c');
      break;
    }

    case 'art-lanterns': {
      // Deep midnight sky gradient
      px(ctx, 0, 0, W, 12, '#080c24');
      px(ctx, 0, 12, W, 12, '#121b45');
      px(ctx, 0, 24, W, 16, '#1f2d66');
      // Stars
      drawStar(ctx, 7, 6, '#ffffff', false);
      drawStar(ctx, 21, 5, '#ffe58f', true);
      drawStar(ctx, 54, 7, '#a8e6ff', false);
      drawStar(ctx, 42, 4, '#ffffff', false);
      // Glowing floating paper lanterns
      const lanterns = [
        { x: 14, y: 15, s: 1 },
        { x: 30, y: 10, s: 2 },
        { x: 46, y: 17, s: 1 },
        { x: 24, y: 24, s: 1 },
        { x: 52, y: 25, s: 1 },
      ];
      lanterns.forEach((l) => {
        // Halo
        px(ctx, l.x - 2, l.y - 2, 6 + l.s * 2, 7 + l.s * 2, 'rgba(255, 196, 86, 0.22)');
        // Lantern body
        px(ctx, l.x, l.y, 3 + l.s, 4 + l.s, '#ff8c42');
        px(ctx, l.x + 1, l.y + 1, 1 + l.s, 2 + l.s, '#ffe66d');
        px(ctx, l.x + 1, l.y + 2 + l.s, 1 + l.s, 1, '#fffbe6');
      });
      // Sleepy rooftops silhouette
      px(ctx, 0, 34, 18, 6, '#090d20');
      px(ctx, 16, 32, 16, 8, '#0c1129');
      px(ctx, 30, 35, 14, 5, '#090d20');
      px(ctx, 42, 31, 22, 9, '#0c1129');
      // Warm rooftop windows
      px(ctx, 5, 36, 2, 2, '#ffd166');
      px(ctx, 22, 35, 2, 2, '#ffd166');
      px(ctx, 48, 34, 2, 2, '#ffe082');
      px(ctx, 53, 34, 2, 2, '#ff9e64');
      break;
    }

    case 'art-clay': {
      // Soft craft mat background
      px(ctx, 0, 0, W, H, '#fce8e6');
      px(ctx, 0, 30, W, 10, '#f3d5d1');
      // Gold keychain ring
      px(ctx, 29, 3, 6, 5, '#d4a33b');
      px(ctx, 30, 4, 4, 3, '#fce8e6');
      px(ctx, 31, 8, 2, 4, '#d4a33b');
      // Sculpted puffy clay cloud charm
      px(ctx, 22, 12, 20, 15, '#ffffff');
      px(ctx, 17, 16, 30, 11, '#ffffff');
      px(ctx, 19, 25, 26, 3, '#d7e3fc');
      // Soft lavender-pink glaze tint
      px(ctx, 23, 13, 8, 3, '#fff0f6');
      // Sleepy face
      px(ctx, 25, 20, 3, 1, '#4a3b5c');
      px(ctx, 36, 20, 3, 1, '#4a3b5c');
      px(ctx, 31, 21, 2, 1, '#4a3b5c');
      px(ctx, 22, 21, 3, 2, '#ffb3c6');
      px(ctx, 39, 21, 3, 2, '#ffb3c6');
      // Hanging star beads
      px(ctx, 47, 16, 4, 4, '#ffd166');
      px(ctx, 48, 15, 2, 6, '#ffd166');
      px(ctx, 12, 24, 3, 3, '#9be7ff');
      break;
    }

    case 'art-city': {
      px(ctx, 0, 0, W, 16, '#0d1330');
      px(ctx, 0, 16, W, 24, '#182452');
      drawMiniCloud(ctx, 6, 5, '#2b3e7a', '#1e2c5c');
      drawMiniCloud(ctx, 40, 7, '#2b3e7a', '#1e2c5c');
      // Apartment blocks
      const bldgs = [
        { x: 4, y: 16, w: 14, h: 24, c: '#111838' },
        { x: 20, y: 12, w: 16, h: 28, c: '#0d142e' },
        { x: 38, y: 18, w: 12, h: 22, c: '#131b3d' },
        { x: 51, y: 14, w: 11, h: 26, c: '#0e1530' },
      ];
      bldgs.forEach((b) => px(ctx, b.x, b.y, b.w, b.h, b.c));
      // Warm & mint lit windows
      const wins = [
        [7, 19, '#ffd166'], [12, 19, '#ff9e64'], [7, 25, '#80ffdb'], [12, 31, '#ffd166'],
        [23, 15, '#ffe082'], [29, 15, '#ffd166'], [23, 21, '#ffd166'], [29, 27, '#72efdd'], [23, 33, '#ffbe76'],
        [41, 21, '#ffd166'], [45, 27, '#ff9eb5'], [41, 33, '#ffe082'],
        [54, 18, '#ffd166'], [57, 24, '#80ffdb'], [54, 30, '#ffd166'],
      ];
      wins.forEach(([wx, wy, wc]) => px(ctx, wx, wy, 3, 3, wc));
      // Diagonal pixel rain streaks
      for (let i = 0; i < 8; i++) {
        px(ctx, 5 + i * 8, 3 + (i % 3) * 4, 1, 3, 'rgba(160, 215, 255, 0.4)');
      }
      break;
    }

    case 'art-embroidery': {
      px(ctx, 0, 0, W, H, '#f4ede4');
      // Wooden hoop outer ring
      px(ctx, 16, 4, 32, 32, '#c89b6e');
      px(ctx, 14, 8, 36, 24, '#c89b6e');
      px(ctx, 18, 2, 28, 36, '#c89b6e');
      // Top screw clasp
      px(ctx, 29, 0, 6, 3, '#b08968');
      // Midnight felt interior
      px(ctx, 18, 6, 28, 28, '#161f47');
      px(ctx, 16, 10, 32, 20, '#161f47');
      px(ctx, 20, 4, 24, 32, '#161f47');
      // Embroidered gold crescent moon & cloud
      px(ctx, 24, 10, 7, 7, '#ffd166');
      px(ctx, 27, 10, 5, 5, '#161f47');
      drawMiniCloud(ctx, 28, 21, '#edf2fb', '#abc4ff');
      // Gold stitched stars + constellation line
      drawStar(ctx, 38, 12, '#ffe58f', true);
      drawStar(ctx, 23, 25, '#ffe58f', false);
      drawStar(ctx, 41, 20, '#ffd166', false);
      px(ctx, 32, 13, 4, 1, 'rgba(255, 229, 143, 0.5)');
      break;
    }

    case 'art-sunset': {
      px(ctx, 0, 0, W, 10, '#4a2c6b');
      px(ctx, 0, 10, W, 10, '#9e4770');
      px(ctx, 0, 20, W, 10, '#e87a64');
      px(ctx, 0, 30, W, 10, '#ffc478');
      // Towering cumulus cloud
      px(ctx, 22, 8, 16, 10, '#ffe3b3');
      px(ctx, 14, 14, 32, 14, '#ffc2a6');
      px(ctx, 8, 22, 48, 14, '#d96b78');
      px(ctx, 24, 10, 12, 5, '#fff3d6');
      px(ctx, 16, 16, 20, 6, '#ffd6ba');
      px(ctx, 10, 27, 44, 9, '#7a3560');
      // Little silhouette bird
      px(ctx, 49, 10, 2, 1, '#3b1d54');
      px(ctx, 52, 10, 2, 1, '#3b1d54');
      px(ctx, 51, 11, 1, 1, '#3b1d54');
      break;
    }

    case 'art-shadowbox': {
      // Wooden frame
      px(ctx, 0, 0, W, H, '#4a3525');
      px(ctx, 3, 3, W - 6, H - 6, '#ffcf70'); // warm LED backlight
      px(ctx, 5, 5, W - 10, H - 10, '#ffe8a3');
      // Layered paper cut silhouettes from light to dark
      // Layer 1 (far back)
      px(ctx, 3, 18, W - 6, 19, '#f2a65a');
      drawMiniCloud(ctx, 10, 14, '#f2a65a', '#f2a65a');
      drawMiniCloud(ctx, 40, 15, '#f2a65a', '#f2a65a');
      // Layer 2 (mid)
      px(ctx, 3, 24, W - 6, 13, '#c86d51');
      drawMiniCloud(ctx, 22, 20, '#c86d51', '#c86d51');
      // Layer 3 (foreground)
      px(ctx, 3, 30, W - 6, 7, '#5e2c45');
      px(ctx, 3, 27, 14, 10, '#5e2c45');
      px(ctx, 47, 26, 14, 11, '#5e2c45');
      // Tiny fairy-light glowing orb in sky
      px(ctx, 29, 9, 6, 6, '#fffdf0');
      drawStar(ctx, 17, 9, '#fffdf0', false);
      drawStar(ctx, 45, 10, '#fffdf0', false);
      break;
    }

    default: {
      px(ctx, 0, 0, W, H, '#1e2c5c');
      drawMiniCloud(ctx, 24, 16, '#ffffff', '#b8d0f8');
      break;
    }
  }
}
