export interface Point {
  x: number;
  y: number;
}

export interface GraphNodeInput {
  id: string;
}

export interface GraphEdgeInput {
  source: string;
  target: string;
  length?: number;
}

/**
 * Automatically computes a 2D graph layout using a force-directed
 * spring algorithm that respects edge weights (weight = 1 / length).
 */
export function computeForceLayout(
  nodes: GraphNodeInput[],
  edges: GraphEdgeInput[],
  centerX: number,
  centerY: number,
  layoutRadius: number = 180,
  iterations: number = 300
): Record<string, Point> {
  const count = nodes.length;
  if (count === 0) return {};

  // Initialize nodes evenly in a circle (prevents degenerate overlap/collinearity)
  const positions: Record<string, Point> = {};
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
    const forces: Record<string, Point> = {};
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