// Imports
import type { GraphData } from '@sontology/core';
import {
  drawVertex,
  defaultVertexStyle,
  drawEdge,
  defaultEdgeStyle,
  computeForceLayout,
} from '@sontology/visual';
import graph from './graphs/p5.json';

/**
 * Matches the canvas resolution to the browser window (with HiDPI scaling)
 * and returns the updated CSS pixel dimensions.
 */
export function fitCanvas(
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D
): { width: number; height: number } {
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

export function drawGraph(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  graph: GraphData,
  activeNodeId: string | null = null
) {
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
    const isActive = node.id === activeNodeId;

    if (pos) {
      drawVertex(ctx, pos.x, pos.y, {
        ...defaultVertexStyle,
        radius: isActive
          ? (node.radius ?? defaultVertexStyle.radius) * 1.25
          : (node.radius ?? defaultVertexStyle.radius),
        fillColor: isActive ? '#000000' : (node.fillColor ?? defaultVertexStyle.fillColor),
        strokeColor: node.strokeColor ?? defaultVertexStyle.strokeColor,
        lineWidth: node.lineWidth ?? defaultVertexStyle.lineWidth,
      });
    }
  }
}