export const defaultEdgeStyle = {
  strokeColor: '#000000',
  lineWidth: 2,
};

export function drawEdge(ctx, x1, y1, x2, y2, style = defaultEdgeStyle) {
  if (!ctx || typeof ctx.beginPath !== 'function') {
    throw new Error('drawEdge: valid CanvasRenderingContext2D is required');
  }

  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = style.strokeColor;
  ctx.lineWidth = style.lineWidth;
  ctx.stroke();
}