// Imports
import type { GraphData } from '@sontology/core';
import { drawGraph, fitCanvas } from './webutils';
import { graphSequencer } from '@sontology/core';
import { LookaheadScheduler, noteToHz, scheduleTone } from '@sontology/audio';
import graph from './graphs/p5.json';
graph satisfies GraphData

// Initialize app
const app = document.getElementById('app');
const canvas = document.createElement('canvas');
const ctx = canvas.getContext('2d');
if (!app) { throw new Error('Could not find #app container'); }
if (!ctx) { throw new Error('Could not initialize 2D canvas context'); }
app.appendChild(canvas);

// Initialize graph
const { width, height } = fitCanvas(canvas, ctx);
drawGraph(ctx, width, height, graph);

// Handlers
const handleWindowResize = () => {
  const { width, height } = fitCanvas(canvas, ctx);
  drawGraph(ctx, width, height, graph, scheduler.getActiveId());
};
window.addEventListener('resize', handleWindowResize);

// Audio
const sequence = graphSequencer(graph.nodes, graph.edges);
const scheduledItems = sequence.map((event) => ({
  id: event.nodeId,
  frequency: noteToHz(event.note),
  durationBeats: event.durationBeats,
}));

const scheduler = new LookaheadScheduler(
  scheduledItems,
  (item, startTime, duration) => {
    scheduleTone({
      frequency: item.frequency,
      duration,
      startTime,
    });
  },
  { bpm: 120 }
);

let animationFrameId: number | null = null;

function renderLoop() {
  drawGraph(ctx!, window.innerWidth, window.innerHeight, graph, scheduler.getActiveId());
  animationFrameId = window.requestAnimationFrame(renderLoop);
}

const togglePlayback = () => {
  const isPlaying = scheduler.toggle();
  if (isPlaying && animationFrameId === null) {
    renderLoop();
  } else if (!isPlaying && animationFrameId !== null) {
    window.cancelAnimationFrame(animationFrameId);
    animationFrameId = null;
    drawGraph(ctx!, window.innerWidth, window.innerHeight, graph, null);
  }
};
window.addEventListener('click', togglePlayback);