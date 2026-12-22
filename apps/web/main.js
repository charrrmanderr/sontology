// IMPORTS
import { drawGraph, fitCanvas } from './webutils.js';
import { createGraphWalker, LookaheadScheduler } from '@sontology/core';
import { getAudioContext, noteToHz, scheduleTone } from '@sontology/audio';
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

// HANDLERS
// - Prevent window resize from erasing graph
const handleWindowResize = () => {
  const { width, height } = fitCanvas(canvas, ctx);
  drawGraph(ctx, width, height, graph, scheduler.getActiveIds());
};
window.addEventListener('resize', handleWindowResize);


///////////////////////////////////////////////////////////////////////////////////////
// Render

// SCHEDULER
const graphWalker = createGraphWalker(graph);

const scheduler = new LookaheadScheduler(
  graphWalker,
  () => getAudioContext().currentTime,
  (event, startTime, durationSec) => renderAudio(event, startTime, durationSec),
  { bpm: 120 }
);

// AUDIO
function renderAudio(event, startTime, durationSec) {
  scheduleTone({
    frequency: noteToHz(event.note),
    duration: durationSec,
    startTime,
  });
}

// VISUAL
let animationFrameId = null;

function renderVisual() {
  drawGraph(ctx, window.innerWidth, window.innerHeight, graph, scheduler.getActiveIds());
  animationFrameId = window.requestAnimationFrame(renderVisual);
}


///////////////////////////////////////////////////////////////////////////////////////
// Interactivity

// CLICK TOGGLER
const clickToggleIsPlaying = () => {
  const isPlaying = scheduler.toggle();
  if (isPlaying && animationFrameId === null) {
    renderVisual();
  } else if (!isPlaying && animationFrameId !== null) {
    window.cancelAnimationFrame(animationFrameId);
    animationFrameId = null;
    drawGraph(ctx, window.innerWidth, window.innerHeight, graph, []);
  }
};
window.addEventListener('click', clickToggleIsPlaying);