export const defaultEdgeStyle = {
  strokeColor: '#000000',
  lineWidth: 1,
  geometry: {
    tension: 1,              // 1 = standard Catmull-Rom, 0 = straight lines
    loopRadius: 32,          // How far self-loops extend outward
    loopAngle: -Math.PI / 2, // Fallback direction if no center or angle is provided
  },
};


// Average position of a node's neighbors excluding `excludeId`
export function getTangentNeighbor(neighbors, positions, nodeId, excludeId) {
  const others = (neighbors[nodeId] || []).filter((id) => id !== excludeId);
  if (others.length === 0) return null;

  let sx = 0;
  let sy = 0;
  for (const id of others) {
    sx += positions[id].x;
    sy += positions[id].y;
  }
  return { x: sx / others.length, y: sy / others.length };
}

/**
 * Defines the edge geometry in one place (Catmull-Rom spline curves & outward self-loops).
 * All themes automatically inherit any changes made here.
 */
export function traceEdgePath(ctx, x1, y1, x2, y2, geometry = {}) {
  ctx.beginPath();

  const dx = x2 - x1;
  const dy = y2 - y1;
  const dist = Math.hypot(dx, dy);

  const isSelfLoop = dist < 0.001;
  const isTwoCycle = !isSelfLoop && Boolean(geometry.hasReverse);

  let perturbx1 = 0;
  let perturby1 = 0;
  let perturbx2 = 0;
  let perturby2 = 0;

  if (isSelfLoop || isTwoCycle) {
    // Self-loop: point outward from graph center.
    // 2-node cycle: point perpendicular to the edge so B->A flips 180°.
    const angle = isSelfLoop
      ? typeof geometry.centerX === 'number' &&
        typeof geometry.centerY === 'number'
        ? Math.atan2(y1 - geometry.centerY, x1 - geometry.centerX)
        : (geometry.loopAngle ?? -Math.PI / 2)
      : Math.atan2(dx, -dy);

    const radius = isSelfLoop
      ? (geometry.loopRadius ?? 32) * 2
      : (geometry.cycleCurve ?? 32);
    const spread = isSelfLoop ? (geometry.loopSpread ?? 0.65) : 0.25;

    perturbx1 = Math.cos(angle - spread) * radius;
    perturby1 = Math.sin(angle - spread) * radius;
    perturbx2 = Math.cos(angle + spread) * radius;
    perturby2 = Math.sin(angle + spread) * radius;
  }

  // 2. Unified Catmull-Rom -> Cubic Bézier control points + perturbation
  const tension = geometry.tension ?? 1;
  const p0 = geometry.prev ?? { x: x1, y: y1 };
  const p3 = geometry.next ?? { x: x2, y: y2 };

  const cp1x = x1 + perturbx1 + ((x2 - p0.x) / 6) * tension;
  const cp1y = y1 + perturby1 + ((y2 - p0.y) / 6) * tension;
  const cp2x = x2 + perturbx2 - ((p3.x - x1) / 6) * tension;
  const cp2y = y2 + perturby2 - ((p3.y - y1) / 6) * tension;

  ctx.moveTo(x1, y1);
  if (tension !== 0 || isSelfLoop || isTwoCycle) {
    ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, x2, y2);
  } else {
    ctx.lineTo(x2, y2);
  }
}

export function drawEdge(ctx, x1, y1, x2, y2, style = defaultEdgeStyle) {
  if (!ctx || typeof ctx.beginPath !== 'function') {
    throw new Error('drawEdge: valid CanvasRenderingContext2D is required');
  }

  ctx.save();
  ctx.lineCap = style.lineCap ?? 'round';

  const geometry = {
    ...defaultEdgeStyle.geometry,
    ...style.geometry,
  };

  if (Array.isArray(style.layers)) {
    for (const layer of style.layers) {
      traceEdgePath(ctx, x1, y1, x2, y2, geometry);
      ctx.strokeStyle =
        typeof layer.strokeColor === 'function'
          ? layer.strokeColor(ctx, x1, y1, x2, y2)
          : layer.strokeColor;
      ctx.lineWidth = layer.lineWidth ?? style.lineWidth;
      ctx.stroke();
    }
  } else {
    traceEdgePath(ctx, x1, y1, x2, y2, geometry);
    ctx.strokeStyle = style.strokeColor;
    ctx.lineWidth = style.lineWidth;
    ctx.stroke();
  }

  ctx.restore();
}