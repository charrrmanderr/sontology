// apps/web/transportcontrols.js
import { createGraphWalker } from '@sontology/core';
import { getKeyboardShortcut } from './utilities/keyboardutils.js';
import { mapInput } from './utilities/interactivityutils.js';

export function transportControls({
  scheduler,
  walkers,
  getGraph,
  startVisualLoop,
  stopVisualLoop,
  drawClearedGraph,
}) {
  let pausedNodeIds = null;

  // Local helpers
  const resetWalker = () => { walkers.alive = createGraphWalker(getGraph()) };

  const clearVisual = () => { drawClearedGraph() };

  const setPausedNodeIds = (ids) => { pausedNodeIds = ids };


  // Transport actions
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

  // Map inputs -> actions
  const playPauseBtn = document.getElementById('btn-play-pause');
  const playPauseShortcut = getKeyboardShortcut('playPause');
  mapInput(playPauseBtn, onPlayPause);
  mapInput(playPauseShortcut, onPlayPause);

  const restartBtn = document.getElementById('btn-restart');
  const restartShortcut = getKeyboardShortcut('restart');
  mapInput(restartBtn, onRestart);
  mapInput(restartShortcut, onRestart);

  const stopBtn = document.getElementById('btn-stop');
  const stopShortcut = getKeyboardShortcut('stop');
  mapInput(stopBtn, onStop);
  mapInput(stopShortcut, onStop);
  
  const updatePlayPauseLabel = () => {
    if (playPauseBtn) {
      const isPlaying = Boolean(scheduler.isPlaying);
      playPauseBtn.classList.toggle('is-playing', isPlaying);
      playPauseBtn.setAttribute('aria-label', isPlaying ? 'Pause' : 'Play');
      playPauseBtn.setAttribute('title', isPlaying ? 'Pause' : 'Play');
    }
  };
  
  return () => pausedNodeIds;
}