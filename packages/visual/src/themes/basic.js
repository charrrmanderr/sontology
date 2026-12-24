import { defaultVertexStyle } from '../vertex.js';
import { defaultEdgeStyle } from '../edge.js';

export const basicTheme = {
  name: 'basic',
  background: {
    color: '#ffffff',
    image: null,
  },
  vertexStyle: {
    ...defaultVertexStyle,
    activeScale: 1,
  },
  edgeStyle: defaultEdgeStyle,
};