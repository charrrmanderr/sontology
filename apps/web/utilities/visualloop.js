// apps/web/visualloop.js
export function createVisualLoop(renderFrame) {
  let animationFrameId = null;

  const start = () => {
    if (animationFrameId !== null) return;
    const loop = () => {
      renderFrame();
      animationFrameId = window.requestAnimationFrame(loop);
    };
    loop();
  };

  const stop = () => {
    if (animationFrameId !== null) {
      window.cancelAnimationFrame(animationFrameId);
      animationFrameId = null;
    }
  };

  return { start, stop };
}