export interface EdgeStyle {
  strokeColor: string;
  lineWidth: number;
}

export const defaultEdgeStyle: EdgeStyle = {
  strokeColor: '#000000',
  lineWidth: 2,
};

export function drawEdge(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  style: EdgeStyle = defaultEdgeStyle
) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = style.strokeColor;
  ctx.lineWidth = style.lineWidth;
  ctx.stroke();
}