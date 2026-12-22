// Imports
import {
  drawVertex,
  defaultVertexStyle,
  drawEdge,
  defaultEdgeStyle,
  computeForceLayout,
} from '@sontology/visual';

/**
 * Matches the canvas resolution to the browser window (with HiDPI scaling)
 * and returns the updated CSS pixel dimensions.
 */
export function fitCanvas(canvas, ctx) {
  if (!canvas || !ctx) {
    throw new Error('fitCanvas: valid canvas and 2D context are required');
  }

  const dpr = window.devicePixelRatio || 1;
  const width = window.innerWidth;
  const height = window.innerHeight;

  canvas.width = width * dpr;
  canvas.height = height * dpr;
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  return { width, height };
}

export function drawGraph(ctx, width, height, graph, activeNodeIds = []) {
  if (!ctx) {
    throw new Error('drawGraph: valid 2D context is required');
  }
  if (!Array.isArray(activeNodeIds)) {
    throw new Error(
      `drawGraph: activeNodeIds must be an array, got ${typeof activeNodeIds}`
    );
  }

  ctx.clearRect(0, 0, width, height);

  const layoutRadius = Math.min(width, height) * 0.3;
  const positions = computeForceLayout(
    graph.nodes,
    graph.edges,
    width / 2,
    height / 2,
    layoutRadius
  );

  // Edges
  for (const edge of graph.edges) {
    const start = positions[edge.source];
    const end = positions[edge.target];

    if (start && end) {
      drawEdge(ctx, start.x, start.y, end.x, end.y, {
        ...defaultEdgeStyle,
        strokeColor: edge.strokeColor ?? defaultEdgeStyle.strokeColor,
        lineWidth: edge.lineWidth ?? defaultEdgeStyle.lineWidth,
      });
    }
  }

  // Vertices
  for (const node of graph.nodes) {
    const pos = positions[node.id];
    const isActive = activeNodeIds.includes(node.id);

    if (pos) {
      const baseRadius = node.radius ?? defaultVertexStyle.radius;

      drawVertex(ctx, pos.x, pos.y, {
        ...defaultVertexStyle,
        radius: isActive ? baseRadius * 1.25 : baseRadius,
        fillColor: isActive ? '#000000' : (node.fillColor ?? defaultVertexStyle.fillColor),
        strokeColor: node.strokeColor ?? defaultVertexStyle.strokeColor,
        lineWidth: node.lineWidth ?? defaultVertexStyle.lineWidth,
      });
    }
  }
}