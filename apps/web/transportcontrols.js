/* Play, Pause, Stop, Restart */

export function createTransportControls({
  scheduler,
  resetWalker,
  startVisualLoop,
  stopVisualLoop,
  clearVisual,
  setPausedNodeIds,
  playPauseBtn,
}) {
  const updatePlayPauseLabel = () => {
    if (playPauseBtn) {
      playPauseBtn.textContent = scheduler.isPlaying ? 'Pause' : 'Play';
    }
  };

  const onPlayPause = () => {
    if (scheduler.isPlaying) {
      setPausedNodeIds(scheduler.getActiveEvents().map((e) => e.nodeId));
      scheduler.pause();
      stopVisualLoop();
    } else {
      setPausedNodeIds(null);
      scheduler.play();
      startVisualLoop();
    }
    updatePlayPauseLabel();
  };

  const onRestart = () => {
    setPausedNodeIds(null);
    scheduler.stop();
    resetWalker();
    scheduler.play();
    startVisualLoop();
    updatePlayPauseLabel();
  };

  const onStop = () => {
    setPausedNodeIds(null);
    scheduler.stop();
    resetWalker();
    stopVisualLoop();
    clearVisual();
    updatePlayPauseLabel();
  };

  return { onPlayPause, onRestart, onStop };
}