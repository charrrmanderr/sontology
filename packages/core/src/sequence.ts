export interface GraphEvent {
  nodeId: string;
  note: string;
  /** Beat position where this event begins */
  beat: number;
  /** Duration in beats */
  durationBeats: number;
}

export interface SequenceNodeInput {
  id: string;
  note: string;
}

export interface SequenceEdgeInput {
  source: string;
  target: string;
  length?: number;
}

/**
 * Builds a timed event sequence by walking the graph starting at nodes[0],
 * following edges in order until it loops back to a visited node or hits a dead end.
 */
export function graphSequencer(
  nodes: SequenceNodeInput[],
  edges: SequenceEdgeInput[]
): GraphEvent[] {
  if (nodes.length === 0) return [];

  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const adjacency = new Map<string, SequenceEdgeInput[]>();

  for (const edge of edges) {
    const list = adjacency.get(edge.source) ?? [];
    list.push(edge);
    adjacency.set(edge.source, list);
  }

  const events: GraphEvent[] = [];
  const visited = new Set<string>();

  let currentId: string | undefined = nodes[0].id;
  let currentBeat = 0;

  while (currentId && !visited.has(currentId)) {
    const node = nodeMap.get(currentId);
    if (!node) break;

    visited.add(currentId);


    const outgoing: SequenceEdgeInput[] = adjacency.get(currentId) ?? [];
    const nextEdge: SequenceEdgeInput | undefined = outgoing[0];
    const durationBeats = nextEdge?.length ?? 1;


    events.push({
      nodeId: node.id,
      note: node.note,
      beat: currentBeat,
      durationBeats,
    });

    currentBeat += durationBeats;
    currentId = nextEdge?.target;
  }

  return events;
}