/*
This utilities script contains the following functions:
- drawGraph
- drawGraphFromTheme
- computeForceLayout
*/

import { drawVertex, defaultVertexStyle } from './vertex.js';
import { drawEdge, defaultEdgeStyle, getTangentNeighbor } from './edge.js';
import { basicTheme } from './themes/basic.js';

export function drawGraphFromTheme(theme = basicTheme) {
  return (ctx, width, height, graph, activeNodeIds = []) =>
    drawGraph(ctx, width, height, graph, activeNodeIds, theme);
}

export function drawGraph(
  ctx,
  width,
  height,
  graph,
  activeNodeIds = [],
  theme = basicTheme
) {

  const {
    vertexStyle = defaultVertexStyle,
    edgeStyle = defaultEdgeStyle,
  } = theme;

  ctx.clearRect(0, 0, width, height);

  const centerX = width / 2;
  const centerY = height / 2;
  const layoutRadius = Math.min(width, height) * 0.3;
  const positions = computeForceLayout(
    graph.nodes,
    graph.edges,
    width / 2,
    height / 2,
    layoutRadius
  );
  for (const node of graph.nodes) {
    const pos = positions[node.id];
    if (pos) {
      node.x = pos.x;
      node.y = pos.y;
    }
  }

  // Adjacency map (ignoring self-loops)
  const neighbors = {};
  for (const node of graph.nodes) {
    neighbors[node.id] = [];
  }
  for (const edge of graph.edges) {
    if (edge.source === edge.target) continue;
    neighbors[edge.source]?.push(edge.target);
    neighbors[edge.target]?.push(edge.source);
  }

  // Edges
  const edgeKeys = new Set(graph.edges.map((e) => `${e.source}->${e.target}`));
  for (const edge of graph.edges) {
    const start = positions[edge.source];
    const end = positions[edge.target];

    if (start && end) {
      // Identify avg pos of previous and next edges
      const prev = getTangentNeighbor(neighbors, positions, edge.source, edge.target);
      const next = getTangentNeighbor(neighbors, positions, edge.target, edge.source);
      // Identify 2-node cycles (edges need to be pushed apart)
      const hasReverse =
        edge.source !== edge.target &&
        edgeKeys.has(`${edge.target}->${edge.source}`);
      // Draw edges, handling self-loops and 2-node cycles
      drawEdge(ctx, start.x, start.y, end.x, end.y, {
        ...edgeStyle,
        strokeColor: edge.strokeColor ?? edgeStyle.strokeColor,
        lineWidth: edge.lineWidth ?? edgeStyle.lineWidth,
        geometry: {
          centerX,
          centerY,
          prev,
          next,
          hasReverse,
          ...edgeStyle.geometry,
          ...edge.geometry,
        },
      });
    }
  }

  // Vertices
  for (const node of graph.nodes) {
    const pos = positions[node.id];
    const isActive = activeNodeIds.includes(node.id);

    if (pos) {
      const baseRadius = node.radius ?? vertexStyle.radius;
      const activeScale = vertexStyle.activeScale ?? 1;

      drawVertex(ctx, pos.x, pos.y, {
        ...vertexStyle,
        isActive,
        radius: isActive ? baseRadius * activeScale : baseRadius,
        fillColor: isActive ? '#000000' : (node.fillColor ?? vertexStyle.fillColor),
        strokeColor: node.strokeColor ?? vertexStyle.strokeColor,
        lineWidth: node.lineWidth ?? vertexStyle.lineWidth,
      });
    }
  }
}


export function computeForceLayout(
  nodes,
  edges,
  centerX,
  centerY,
  layoutRadius = 180,
  iterations = 300
) {
  if (!Array.isArray(nodes)) {
    throw new Error('computeForceLayout: nodes must be an array');
  }
  if (!Array.isArray(edges)) {
    throw new Error('computeForceLayout: edges must be an array');
  }

  const count = nodes.length;
  if (count === 0) return {};

  // Initialize nodes evenly in a circle (prevents degenerate overlap/collinearity)
  const positions = {};
  nodes.forEach((node, i) => {
    const angle = -Math.PI / 2 + (2 * Math.PI * i) / count;
    positions[node.id] = {
      x: Math.cos(angle),
      y: Math.sin(angle),
    };
  });

  const repulsionStrength = 1.0;
  const springStrength = 0.4;
  const damping = 0.1;

  for (let iter = 0; iter < iterations; iter++) {
    const forces = {};
    for (const node of nodes) {
      forces[node.id] = { x: 0, y: 0 };
    }

    // 1. Repulsive forces between all pairs of nodes
    for (let i = 0; i < count; i++) {
      for (let j = i + 1; j < count; j++) {
        const a = nodes[i].id;
        const b = nodes[j].id;
        const dx = positions[b].x - positions[a].x;
        const dy = positions[b].y - positions[a].y;
        const dist = Math.hypot(dx, dy) || 0.001;

        const force = repulsionStrength / (dist * dist);
        const fx = (dx / dist) * force;
        const fy = (dy / dist) * force;

        forces[a].x -= fx;
        forces[a].y -= fy;
        forces[b].x += fx;
        forces[b].y += fy;
      }
    }

    // 2. Attractive spring forces along edges using weight = 1 / length
    for (const edge of edges) {
      const p1 = positions[edge.source];
      const p2 = positions[edge.target];
      if (!p1 || !p2) continue;

      const length = edge.length && edge.length > 0 ? edge.length : 1;
      const weight = 1 / length;

      const dx = p2.x - p1.x;
      const dy = p2.y - p1.y;
      const dist = Math.hypot(dx, dy) || 0.001;

      // Target rest distance is proportional to edge length; pull scales with weight
      const displacement = dist - length;
      const force = springStrength * weight * displacement;
      const fx = (dx / dist) * force;
      const fy = (dy / dist) * force;

      forces[edge.source].x += fx;
      forces[edge.source].y += fy;
      forces[edge.target].x -= fx;
      forces[edge.target].y -= fy;
    }

    // 3. Apply forces with damping
    for (const node of nodes) {
      positions[node.id].x += forces[node.id].x * damping;
      positions[node.id].y += forces[node.id].y * damping;
    }
  }

  // 4. Center and normalize to fit layoutRadius around (centerX, centerY)
  let avgX = 0;
  let avgY = 0;
  for (const node of nodes) {
    avgX += positions[node.id].x;
    avgY += positions[node.id].y;
  }
  avgX /= count;
  avgY /= count;

  let maxDist = 0;
  for (const node of nodes) {
    positions[node.id].x -= avgX;
    positions[node.id].y -= avgY;
    const d = Math.hypot(positions[node.id].x, positions[node.id].y);
    if (d > maxDist) maxDist = d;
  }

  const scale = maxDist > 0 ? layoutRadius / maxDist : 1;
  for (const node of nodes) {
    positions[node.id].x = centerX + positions[node.id].x * scale;
    positions[node.id].y = centerY + positions[node.id].y * scale;
  }

  return positions;
}
