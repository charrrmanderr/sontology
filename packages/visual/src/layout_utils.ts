export interface Point {
  x: number;
  y: number;
}

/**
 * Returns hard-coded pentagon coordinates for a K5 graph,
 * centered at (centerX, centerY) with the given layout radius.
 */
export function getK5Layout(
  centerX: number,
  centerY: number,
  layoutRadius: number = 180
): Record<string, Point> {
  return {
    // Starting at the top (-90°) and moving clockwise in 72° steps
    v0: {
      x: centerX + layoutRadius * Math.cos(-Math.PI / 2),
      y: centerY + layoutRadius * Math.sin(-Math.PI / 2),
    },
    v1: {
      x: centerX + layoutRadius * Math.cos(-Math.PI / 2 + (2 * Math.PI) / 5),
      y: centerY + layoutRadius * Math.sin(-Math.PI / 2 + (2 * Math.PI) / 5),
    },
    v2: {
      x: centerX + layoutRadius * Math.cos(-Math.PI / 2 + (4 * Math.PI) / 5),
      y: centerY + layoutRadius * Math.sin(-Math.PI / 2 + (4 * Math.PI) / 5),
    },
    v3: {
      x: centerX + layoutRadius * Math.cos(-Math.PI / 2 + (6 * Math.PI) / 5),
      y: centerY + layoutRadius * Math.sin(-Math.PI / 2 + (6 * Math.PI) / 5),
    },
    v4: {
      x: centerX + layoutRadius * Math.cos(-Math.PI / 2 + (8 * Math.PI) / 5),
      y: centerY + layoutRadius * Math.sin(-Math.PI / 2 + (8 * Math.PI) / 5),
    },
  };
}