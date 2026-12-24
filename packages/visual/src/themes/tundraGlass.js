// packages/visual/src/themes/tundraGlass.js
export const tundraGlassTheme = {
  name: 'tundra-glass',
  background: {
    color: '#d8e4ec',
    image: "url('https://media.giphy.com/media/vjhWTm6AvX2g0/giphy.gif')",
  },
  edgeStyle: {
    strokeColor: 'rgba(15, 22, 30, 0.85)',
    lineWidth: 1.5,
    layers: [
      // Subtle icy halo so black lines remain crisp over darker pine/shadow areas
      {
        strokeColor: 'rgba(225, 240, 250, 0.35)',
        lineWidth: 3.5,
      },
      // Core black ink/obsidian line
      {
        strokeColor: 'rgba(10, 14, 18, 0.9)',
        lineWidth: 1.4,
      },
    ],
  },
  vertexStyle: {
    radius: 12,
    fillColor: 'rgba(15, 20, 28, 0.82)',
    strokeColor: 'rgba(230, 245, 255, 0.55)',
    lineWidth: 1,
    activeScale: 1.25,
    paint(ctx, x, y, r, style, tracePath) {
      const isActive = Boolean(style.isActive);

      // 1. Soft cold drop shadow (or frosty silver-blue halo when active)
      ctx.save();
      tracePath();
      ctx.shadowColor = isActive
        ? 'rgba(165, 215, 255, 0.9)'
        : 'rgba(10, 20, 32, 0.45)';
      ctx.shadowBlur = isActive ? 30 : 18;
      ctx.shadowOffsetY = isActive ? 0 : 8;
      ctx.fillStyle = isActive
        ? 'rgba(20, 30, 42, 0.65)'
        : 'rgba(10, 15, 22, 0.25)';
      ctx.fill();
      ctx.restore();

      // Clip interior lighting to sphere
      ctx.save();
      tracePath();
      ctx.clip();

      // 2. Obsidian / smoked black glass body gradient
      const bodyGrad = ctx.createRadialGradient(
        x - r * 0.32,
        y - r * 0.35,
        r * 0.08,
        x,
        y,
        r
      );
      if (isActive) {
        bodyGrad.addColorStop(0, 'rgba(130, 165, 195, 0.95)');
        bodyGrad.addColorStop(0.3, 'rgba(42, 54, 68, 0.92)');
        bodyGrad.addColorStop(0.75, 'rgba(12, 16, 22, 0.94)');
        bodyGrad.addColorStop(1, 'rgba(0, 0, 0, 0.98)');
      } else {
        bodyGrad.addColorStop(0, 'rgba(105, 120, 135, 0.88)');
        bodyGrad.addColorStop(0.32, 'rgba(30, 36, 44, 0.86)');
        bodyGrad.addColorStop(0.75, 'rgba(8, 10, 14, 0.92)');
        bodyGrad.addColorStop(1, 'rgba(0, 0, 0, 0.96)');
      }
      ctx.fillStyle = bodyGrad;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);

      // 3. Bottom snow-reflection bounce light
      const bounceGrad = ctx.createRadialGradient(
        x,
        y + r * 0.78,
        r * 0.05,
        x,
        y + r * 0.65,
        r * 0.72
      );
      bounceGrad.addColorStop(
        0,
        isActive ? 'rgba(210, 238, 255, 0.65)' : 'rgba(195, 220, 240, 0.32)'
      );
      bounceGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = bounceGrad;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);

      // 4. Top glossy specular dome highlight
      const glossGrad = ctx.createLinearGradient(x, y - r * 0.96, x, y - r * 0.05);
      glossGrad.addColorStop(0, 'rgba(255, 255, 255, 0.78)');
      glossGrad.addColorStop(0.55, 'rgba(220, 238, 250, 0.2)');
      glossGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');

      ctx.beginPath();
      ctx.ellipse(x, y - r * 0.46, r * 0.66, r * 0.42, 0, 0, Math.PI * 2);
      ctx.fillStyle = glossGrad;
      ctx.fill();

      // 5. Sharp lens glint dot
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
      ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.fill();
      ctx.restore();

      // 6. Crisp frosted rim highlight to keep the black orb defined
      ctx.save();
      tracePath();
      ctx.lineWidth = isActive ? 1.5 : 0.85;
      ctx.strokeStyle = isActive
        ? 'rgba(235, 248, 255, 0.9)'
        : 'rgba(200, 220, 235, 0.4)';
      ctx.stroke();
      ctx.restore();
    },
  },
};