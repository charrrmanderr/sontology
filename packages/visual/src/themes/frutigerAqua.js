// packages/visual/src/themes/frutigerAqua.js
import { frutigerAeroTheme } from './frutigerAero.js';

const COLOR_PALETTE = [
  { light: 'rgba(255, 195, 130, 0.85)', mid: 'rgba(235, 105, 20, 0.82)', dark: 'rgba(135, 45, 5, 0.92)', glow: 'rgba(255, 135, 45, 0.95)' }, // Clownfish Orange
  { light: 'rgba(255, 245, 135, 0.85)', mid: 'rgba(225, 205, 25, 0.82)', dark: 'rgba(125, 110, 5, 0.92)', glow: 'rgba(255, 235, 70, 0.95)' }, // Yellow Tang / Sunflower Gold
  { light: 'rgba(175, 225, 195, 0.85)', mid: 'rgba(55, 145, 110, 0.82)', dark: 'rgba(20, 65, 55, 0.92)', glow: 'rgba(85, 195, 150, 0.95)' }, // Sea Turtle Sage & Teal
  { light: 'rgba(235, 175, 140, 0.85)', mid: 'rgba(185, 95, 55, 0.82)', dark: 'rgba(100, 40, 20, 0.92)', glow: 'rgba(215, 125, 80, 0.95)' }, // Branching Terracotta Coral
  { light: 'rgba(145, 175, 255, 0.85)', mid: 'rgba(35, 85, 225, 0.82)', dark: 'rgba(12, 32, 120, 0.92)', glow: 'rgba(75, 125, 255, 0.95)' }, // Royal Blue Tang
  { light: 'rgba(245, 225, 195, 0.85)', mid: 'rgba(205, 165, 115, 0.82)', dark: 'rgba(115, 80, 45, 0.92)', glow: 'rgba(235, 200, 145, 0.95)' }, // Warm Reef Sand / Bone Coral
];

// Cache a random palette entry per node coordinate so colors don't flicker on redraw
const nodeColorCache = new Map();

function getColorForNode(x, y) {
  const key = `${Math.round(x)},${Math.round(y)}`;
  if (!nodeColorCache.has(key)) {
    const pick = COLOR_PALETTE[Math.floor(Math.random() * COLOR_PALETTE.length)];
    nodeColorCache.set(key, pick);
  }
  return nodeColorCache.get(key);
}

export const frutigerAquaTheme = {
  ...frutigerAeroTheme,
  name: 'frutiger-aqua',
  background: {
    color: '#0b4f6c',
    image: "url('https://media.giphy.com/media/QjkkR8Nn0clgYcnOtC/giphy.gif')",
  },
  vertexStyle: {
    ...frutigerAeroTheme.vertexStyle,
    activeScale: 1.25,
    paint(ctx, x, y, r, style, tracePath) {
      const isActive = Boolean(style.isActive);
      const tint = getColorForNode(x, y);

      // 1. Drop shadow or glowing halo when active
      ctx.save();
      tracePath();
      ctx.shadowColor = isActive ? tint.glow : 'rgba(0, 35, 55, 0.35)';
      ctx.shadowBlur = isActive ? 34 : 20;
      ctx.shadowOffsetY = isActive ? 0 : 10;
      ctx.fillStyle = isActive ? tint.light : 'rgba(200, 240, 255, 0.12)';
      ctx.fill();
      ctx.restore();

      // Clip interior lighting to sphere
      ctx.save();
      tracePath();
      ctx.clip();

      // 2. Reef-inspired glass sphere body gradient
      const bodyGrad = ctx.createRadialGradient(
        x - r * 0.3,
        y - r * 0.35,
        r * 0.08,
        x,
        y,
        r
      );
      bodyGrad.addColorStop(0, isActive ? 'rgba(255, 255, 255, 0.95)' : 'rgba(255, 255, 255, 0.78)');
      bodyGrad.addColorStop(0.35, tint.light);
      bodyGrad.addColorStop(0.75, tint.mid);
      bodyGrad.addColorStop(1, tint.dark);
      ctx.fillStyle = bodyGrad;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);

      // 3. Bottom caustic bounce light
      const bounceGrad = ctx.createRadialGradient(
        x,
        y + r * 0.78,
        r * 0.05,
        x,
        y + r * 0.65,
        r * 0.75
      );
      bounceGrad.addColorStop(
        0,
        isActive ? 'rgba(255, 255, 255, 0.85)' : 'rgba(255, 255, 255, 0.5)'
      );
      bounceGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = bounceGrad;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);

      // 4. Top glossy specular dome highlight
      const glossGrad = ctx.createLinearGradient(x, y - r * 0.96, x, y - r * 0.05);
      glossGrad.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
      glossGrad.addColorStop(0.6, 'rgba(255, 255, 255, 0.25)');
      glossGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');

      ctx.beginPath();
      ctx.ellipse(x, y - r * 0.46, r * 0.66, r * 0.42, 0, 0, Math.PI * 2);
      ctx.fillStyle = glossGrad;
      ctx.fill();

      // 5. Lens glint dot
      ctx.beginPath();
      ctx.ellipse(
        x - r * 0.36,
        y - r * 0.52,
        r * 0.14,
        r * 0.07,
        -Math.PI / 5,
        0,
        Math.PI * 2
      );
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.fill();
      ctx.restore();
    },
  },
};