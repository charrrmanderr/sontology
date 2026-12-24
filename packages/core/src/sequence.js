import { validateGraph } from './coreutils.js';

/**
 * Returns a stateful walker function that steps through the graph starting at
 * graph.nodes[0]. On each call, it returns an array of event objects for the
 * current frontier of active nodes and advances to all downstream target nodes
 * (without deduplication).
 *
 * Returns null once no downstream nodes remain.
 */
export function createGraphWalker(graph) {
  validateGraph(graph);

  const { nodes, edges } = graph;
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const adjacency = new Map();

  for (const edge of edges) {
    const list = adjacency.get(edge.source) ?? [];
    list.push(edge);
    adjacency.set(edge.source, list);
  }

  let currentIds = nodes[0] ? [nodes[0].id] : [];
  let currentBeat = 0;

  return () => {
    if (currentIds.length === 0) return null;

    const events = [];
    const nextIds = [];

    for (const id of currentIds) {
      const node = nodeMap.get(id);
      if (!node) {
        console.warn(`createGraphWalker: node "${id}" not found in graph.nodes`);
        continue;
      }

      const outgoing = adjacency.get(id) ?? [];
      const durationBeats = outgoing[0]?.length ?? 1;

      events.push({
         ...node,
        nodeId: node.id,
        note: node.note,
        beat: currentBeat,
        durationBeats,
      });

      for (const edge of outgoing) {
        nextIds.push(edge.target);
      }
    }

    if (events.length === 0) return null;

    currentBeat += 1;
    currentIds = nextIds;

    return events;
  };
}

/**
 * Builds a finite event list by walking the graph starting at graph.nodes[0],
 * emitting events breadth-first until it hits a dead end or a cycle.
 */
export function graphSequencer(graph) {
  validateGraph(graph);
  if (graph.nodes.length === 0) return [];

  const graphWalker = createGraphWalker(graph);
  const events = [];
  const visited = new Set();

  let batch = graphWalker();
  while (batch) {
    let addedNew = false;

    for (const event of batch) {
      if (!visited.has(event.nodeId)) {
        visited.add(event.nodeId);
        events.push(event);
        addedNew = true;
      }
    }

    if (!addedNew) break;
    batch = graphWalker();
  }

  return events;
}