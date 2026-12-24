export const defaultVertexStyle = {
  radius: 8,
  fillColor: '#ffffff',
  strokeColor: '#000000',
  lineWidth: 1,
};

/**
 * Defines the vertex geometry in one place (circle, polygon, etc.).
 * All themes automatically inherit any changes made here.
 */
export function traceVertexPath(ctx, x, y, radius) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
}

export function drawVertex(ctx, x, y, style = defaultVertexStyle) {
  if (!ctx || typeof ctx.beginPath !== 'function') {
    throw new Error('drawVertex: valid CanvasRenderingContext2D is required');
  }
  if (typeof style.radius !== 'number' || style.radius < 0) {
    throw new Error(`drawVertex: invalid radius (${style.radius})`);
  }

  ctx.save();

  if (typeof style.paint === 'function') {
    style.paint(ctx, x, y, style.radius, style, () =>
      traceVertexPath(ctx, x, y, style.radius)
    );
  } else {
    traceVertexPath(ctx, x, y, style.radius);
    ctx.fillStyle = style.fillColor;
    ctx.fill();
    ctx.lineWidth = style.lineWidth;
    ctx.strokeStyle = style.strokeColor;
    ctx.stroke();
  }

  ctx.restore();
}