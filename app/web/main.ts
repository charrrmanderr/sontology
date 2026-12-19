import {
  drawVertex,
  defaultVertexStyle,
  drawEdge,
  defaultEdgeStyle,
  getK5Layout,
} from '@sontology/visual';
import k5Data from './k5.json';

const app = document.getElementById('app');

if (!app) {
  throw new Error('Could not find #app container');
}

const canvas = document.createElement('canvas');
const ctx = canvas.getContext('2d');

if (!ctx) {
  throw new Error('Could not initialize 2D canvas context');
}

app.appendChild(canvas);

function resizeCanvas() {
  const dpr = window.devicePixelRatio || 1;
  const width = window.innerWidth;
  const height = window.innerHeight;

  canvas.width = width * dpr;
  canvas.height = height * dpr;
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;

  ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
  draw(width, height);
}

function draw(width: number, height: number) {
  ctx!.clearRect(0, 0, width, height);

  // Calculate positions for the K5 nodes centered in the viewport
  const layoutRadius = Math.min(width, height) * 0.3;
  const positions = getK5Layout(width / 2, height / 2, layoutRadius);

  // 1. Draw all edges first so they sit behind the vertices
  for (const edge of k5Data.edges) {
    const start = positions[edge.source];
    const end = positions[edge.target];

    if (start && end) {
      drawEdge(ctx!, start.x, start.y, end.x, end.y, {
        ...defaultEdgeStyle,
        strokeColor: edge.strokeColor,
        lineWidth: edge.lineWidth,
      });
    }
  }

  // 2. Draw all vertices on top
  for (const node of k5Data.nodes) {
    const pos = positions[node.id];

    if (pos) {
      drawVertex(ctx!, pos.x, pos.y, {
        ...defaultVertexStyle,
        radius: node.radius,
        fillColor: node.fillColor,
        strokeColor: node.strokeColor,
        lineWidth: node.lineWidth,
      });
    }
  }
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();