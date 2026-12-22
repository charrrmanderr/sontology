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