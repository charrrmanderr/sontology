// IMPORTS
import { fitCanvas } from './utilities/webutils.js';
import { createGraphWalker, LookaheadScheduler } from '@sontology/core';
// import { getAudioContext, noteToHz, scheduleTone } from '@sontology/audio';
import { getAudioContext, initSoundFonts, scheduleSound } from '@sontology/audio';
import { drawGraphFromTheme, basicTheme } from '@sontology/visual';
import { transportControls } from './transportcontrols.js';
import { graphChooser } from './choosegraph.js';
import { createVisualLoop } from './utilities/visualloop.js';
import { themeChooser } from './choosetheme.js';
// import graph from '../../graphs/mytree.json';

let graph = { nodes: [], edges: [] };
let activeTheme = basicTheme;
let drawGraph = drawGraphFromTheme(activeTheme);


///////////////////////////////////////////////////////////////////////////////////////
// Initialization

// INITIALIZE APP
const app = document.getElementById('app');
const canvas = document.createElement('canvas');
const ctx = canvas.getContext('2d');
app.appendChild(canvas);

// INITIALIZE THEME
function applyThemeBackground(theme) {
  document.body.style.backgroundColor = theme.background?.color ?? '#ffffff';
  document.body.style.backgroundImage = theme.background?.image ?? 'none';
}
applyThemeBackground(activeTheme);

// INITIALIZE GRAPH
const { width, height } = fitCanvas(canvas, ctx);
drawGraph(ctx, width, height, graph);


// INITIALIZE SAMPLES
initSoundFonts();

// HANDLERS
// - Prevent window resize from erasing graph
const handleWindowResize = () => {
  const { width, height } = fitCanvas(canvas, ctx);
  const activeNodeIds =
    getPausedNodeIds() ?? scheduler.getActiveEvents().map((e) => e.nodeId);
  drawGraph(ctx, width, height, graph, activeNodeIds);
};
window.addEventListener('resize', handleWindowResize);


///////////////////////////////////////////////////////////////////////////////////////
// Render

// SCHEDULER
const walkers = { alive: createGraphWalker(graph) };
const scheduler = new LookaheadScheduler(
  () => walkers.alive(),
  () => getAudioContext().currentTime,
  (event, startTime, durationSec) => renderAudio(event, startTime, durationSec),
  { bpm: 120 }
);

// AUDIO -- this is what is called by the scheduler on each audio event
// function renderAudio(event, startTime, durationSec) {
//   scheduleTone({
//     frequency: noteToHz(event.note),
//     duration: durationSec,
//     startTime,
//   });
// }
function renderAudio(event, startTime, durationSec) {
  scheduleSound(event, startTime, durationSec);
}

// VISUAL -- this checks in with the scheduler for a list of active events and renders the appropriate visual
function renderVisual() {
  const activeNodeIds = scheduler.getActiveEvents().map((event) => event.nodeId);
  drawGraph(ctx, window.innerWidth, window.innerHeight, graph, activeNodeIds);
}
const visualLoop = createVisualLoop(renderVisual);


///////////////////////////////////////////////////////////////////////////////////////
// Interactivity

/* Transport controls */
const getPausedNodeIds = transportControls({
  scheduler,
  walkers,
  getGraph: () => graph,
  startVisualLoop: visualLoop.start,
  stopVisualLoop: visualLoop.stop,
  drawClearedGraph: () => drawGraph(ctx, window.innerWidth, window.innerHeight, graph),
});

/* Graph selection dropdown menu */
graphChooser({
  onSelect: (nextGraph) => {
    graph = nextGraph;
  },
});

/* Theme selection dropdown menu */
themeChooser({
  initialThemeKey: 'basic',
  onSelect: (nextTheme) => {
    activeTheme = nextTheme;
    drawGraph = drawGraphFromTheme(nextTheme);
    applyThemeBackground(nextTheme);

    const activeNodeIds =
      getPausedNodeIds() ?? scheduler.getActiveEvents().map((e) => e.nodeId);
    drawGraph(ctx, window.innerWidth, window.innerHeight, graph, activeNodeIds);
  },
});