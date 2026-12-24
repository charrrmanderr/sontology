// packages/visual/src/themes/frutigerAero.js
const baseLineWidth = 1.5;

export const frutigerAeroTheme = {
  name: 'frutiger-aero',
  background: {
    color: '#3a7d44',
    image: "url('https://media.giphy.com/media/Ny6tc0CUS0CmQ/giphy.gif')",
  },
  edgeStyle: {
    strokeColor: 'rgba(225, 240, 255, 0.85)',
    lineWidth: baseLineWidth,
    layers: [
      // Outer shadow for depth over the grass GIF
      {
        strokeColor: 'rgba(0, 30, 60, 0.28)',
        lineWidth: baseLineWidth + 5,
      },
      // Main silver-white wire gradient
      {
        lineWidth: baseLineWidth + 1.5,
        strokeColor: (ctx, x1, y1, x2, y2) => {
          const grad = ctx.createLinearGradient(x1, y1, x2, y2);
          grad.addColorStop(0, 'rgba(210, 232, 245, 0.85)');
          grad.addColorStop(0.5, 'rgba(255, 255, 255, 0.98)');
          grad.addColorStop(1, 'rgba(190, 218, 235, 0.85)');
          return grad;
        },
      },
      // Bright inner core filament
      {
        strokeColor: '#ffffff',
        lineWidth: Math.max(1, baseLineWidth * 0.45),
      },
    ],
  },
  vertexStyle: {
    radius: 12,
    fillColor: 'rgba(120, 215, 255, 0.35)',
    strokeColor: 'rgba(255, 255, 255, 0.85)',
    activeScale: 1.25,
    lineWidth: 1,
    paint(ctx, x, y, r, style, tracePath) {
      const isActive = Boolean(style.isActive);

      // 1. Drop shadow or glowing cyan halo when active
      ctx.save();
      tracePath();
      ctx.shadowColor = isActive
        ? 'rgba(0, 235, 255, 0.85)'
        : 'rgba(0, 35, 55, 0.35)';
      ctx.shadowBlur = isActive ? 34 : 20;
      ctx.shadowOffsetY = isActive ? 0 : 10;
      ctx.fillStyle = isActive
        ? 'rgba(110, 240, 255, 0.45)'
        : 'rgba(200, 240, 255, 0.12)';
      ctx.fill();
      ctx.restore();

      // Clip interior lighting to sphere
      ctx.save();
      tracePath();
      ctx.clip();

      // 2. Glass sphere body gradient
      const bodyGrad = ctx.createRadialGradient(
        x - r * 0.3,
        y - r * 0.35,
        r * 0.08,
        x,
        y,
        r
      );
      if (isActive) {
        bodyGrad.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
        bodyGrad.addColorStop(0.35, 'rgba(110, 242, 255, 0.72)');
        bodyGrad.addColorStop(0.75, 'rgba(0, 175, 235, 0.58)');
        bodyGrad.addColorStop(1, 'rgba(0, 110, 175, 0.78)');
      } else {
        bodyGrad.addColorStop(0, 'rgba(255, 255, 255, 0.75)');
        bodyGrad.addColorStop(0.35, 'rgba(165, 230, 255, 0.42)');
        bodyGrad.addColorStop(0.75, 'rgba(65, 175, 225, 0.35)');
        bodyGrad.addColorStop(1, 'rgba(25, 95, 145, 0.52)');
      }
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
        isActive ? 'rgba(200, 255, 245, 0.85)' : 'rgba(190, 255, 230, 0.55)'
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