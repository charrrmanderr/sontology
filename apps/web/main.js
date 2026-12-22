// IMPORTS
import { drawGraph, fitCanvas } from './webutils.js';
import { createGraphWalker, LookaheadScheduler } from '@sontology/core';
import { getAudioContext, noteToHz, scheduleTone } from '@sontology/audio';
import { getKeyboardShortcut } from './keyboardutils.js';
import { mapInput } from './interactivity.js';
import { createTransportControls } from './transportcontrols.js';
import graph from './graphs/mytree.json';

///////////////////////////////////////////////////////////////////////////////////////
// Initialization

// INITIALIZE APP
const app = document.getElementById('app');
const canvas = document.createElement('canvas');
const ctx = canvas.getContext('2d');
if (!app) { throw new Error('Could not find #app container'); }
if (!ctx) { throw new Error('Could not initialize 2D canvas context'); }
app.appendChild(canvas);

// INITIALIZE GRAPH
const { width, height } = fitCanvas(canvas, ctx);
drawGraph(ctx, width, height, graph);

// Visual state snapshot for preserving highlights while paused
let pausedNodeIds = null;

// HANDLERS
// - Prevent window resize from erasing graph
const handleWindowResize = () => {
  const { width, height } = fitCanvas(canvas, ctx);
  const activeNodeIds =
    pausedNodeIds ?? scheduler.getActiveEvents().map((event) => event.nodeId);
  drawGraph(ctx, width, height, graph, activeNodeIds);
};
window.addEventListener('resize', handleWindowResize);


///////////////////////////////////////////////////////////////////////////////////////
// Render

// SCHEDULER
let graphWalker = createGraphWalker(graph);
const scheduler = new LookaheadScheduler(
  () => graphWalker(),
  () => getAudioContext().currentTime,
  (event, startTime, durationSec) => renderAudio(event, startTime, durationSec),
  { bpm: 120 }
);

// AUDIO -- this is what is called by the scheduler on each audio event
function renderAudio(event, startTime, durationSec) {
  scheduleTone({
    frequency: noteToHz(event.note),
    duration: durationSec,
    startTime,
  });
}

// VISUAL -- this checks in with the scheduler for a list of active events and renders the appropriate visual
let animationFrameId = null;
function renderVisual() {
  const activeNodeIds = scheduler.getActiveEvents().map((event) => event.nodeId);
  drawGraph(ctx, window.innerWidth, window.innerHeight, graph, activeNodeIds);
  animationFrameId = window.requestAnimationFrame(renderVisual);
}


///////////////////////////////////////////////////////////////////////////////////////
// Interactivity

// Visual loop helpers
const startVisualLoop = () => {
  if (animationFrameId === null) {
    renderVisual();
  }
};

const stopVisualLoop = () => {
  if (animationFrameId !== null) {
    window.cancelAnimationFrame(animationFrameId);
    animationFrameId = null;
  }
};

// Button elements
const playPauseBtn = document.getElementById('btn-play-pause');
const restartBtn = document.getElementById('btn-restart');
const stopBtn = document.getElementById('btn-stop');

// Transport actions
const { onPlayPause, onRestart, onStop } = createTransportControls({
  scheduler,
  resetWalker: () => {
    graphWalker = createGraphWalker(graph);
  },
  startVisualLoop,
  stopVisualLoop,
  clearVisual: () => {
    drawGraph(ctx, window.innerWidth, window.innerHeight, graph, []);
  },
  setPausedNodeIds: (ids) => {
    pausedNodeIds = ids;
  },
  playPauseBtn,
});

// Map inputs -> actions
const playPauseShortcut = getKeyboardShortcut('playPause');
mapInput(playPauseBtn, onPlayPause);
mapInput(playPauseShortcut, onPlayPause);

const restartShortcut = getKeyboardShortcut('restart');
mapInput(restartBtn, onRestart);
mapInput(restartShortcut, onRestart);

const stopShortcut = getKeyboardShortcut('stop');
mapInput(stopBtn, onStop);
mapInput(stopShortcut, onStop);