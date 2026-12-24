import { defaultVertexStyle } from '../vertex.js';
import { defaultEdgeStyle } from '../edge.js';

const BACKGROUND_COLOR = '#000000';
const EDGE_COLOR = '#e6e656';
const NODE_BORDER_COLOR = '#e6e656';
const NODE_FILL_COLOR = '#000000';
const NODE_ACTIVE_FILL_COLOR = '#e6e656';

export const bumblebeeTheme = {
  name: 'bumblebee',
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