export interface VertexStyle {
  radius: number;
  fillColor: string;
  strokeColor: string;
  lineWidth: number;
}

export const defaultVertexStyle: VertexStyle = {
  radius: 80,
  fillColor: '#ffffff',
  strokeColor: '#000000',
  lineWidth: 4,
};

export function drawVertex(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  style: VertexStyle = defaultVertexStyle
) {
  ctx.beginPath();
  ctx.arc(x, y, style.radius, 0, Math.PI * 2);
  ctx.fillStyle = style.fillColor;
  ctx.fill();
  ctx.lineWidth = style.lineWidth;
  ctx.strokeStyle = style.strokeColor;
  ctx.stroke();
}