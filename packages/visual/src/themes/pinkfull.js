import { defaultVertexStyle } from '../vertex.js';
import { defaultEdgeStyle } from '../edge.js';

const BACKGROUND_COLOR = '#ffb0c6';
const EDGE_COLOR = '#FFFFFF';
const NODE_BORDER_COLOR = '#a3c4f0';
const NODE_FILL_COLOR = '#ffb0c6';
const NODE_ACTIVE_FILL_COLOR = '#FFFFFF';

export const pinkFullTheme = {
  name: 'pink-full',
  background: {
    color: BACKGROUND_COLOR,
    image: null,
  },
  edgeStyle: {
    ...defaultEdgeStyle,
    strokeColor: EDGE_COLOR,
    lineWidth: 1.5,
  },
  vertexStyle: {
    ...defaultVertexStyle,
    radius: 10,
    fillColor: NODE_FILL_COLOR,
    strokeColor: NODE_BORDER_COLOR,
    lineWidth: 2,
    paint(ctx, x, y, r, style, tracePath) {
      const isActive = Boolean(style.isActive);

      tracePath();
      ctx.fillStyle = isActive ? NODE_ACTIVE_FILL_COLOR : NODE_FILL_COLOR;
      ctx.fill();

      ctx.lineWidth = style.lineWidth;
      ctx.strokeStyle = NODE_BORDER_COLOR;
      ctx.stroke();
    },
  },
};