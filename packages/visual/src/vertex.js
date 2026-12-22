export const defaultVertexStyle = {
  radius: 80,
  fillColor: '#ffffff',
  strokeColor: '#000000',
  lineWidth: 4,
};

export function drawVertex(ctx, x, y, style = defaultVertexStyle) {
  if (!ctx || typeof ctx.beginPath !== 'function') {
    throw new Error('drawVertex: valid CanvasRenderingContext2D is required');
  }
  if (typeof style.radius !== 'number' || style.radius < 0) {
    throw new Error(`drawVertex: invalid radius (${style.radius})`);
  }

  ctx.beginPath();
  ctx.arc(x, y, style.radius, 0, Math.PI * 2);
  ctx.fillStyle = style.fillColor;
  ctx.fill();
  ctx.lineWidth = style.lineWidth;
  ctx.strokeStyle = style.strokeColor;
  ctx.stroke();
}