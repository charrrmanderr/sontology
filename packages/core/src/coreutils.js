/**
 * Validates that a graph object has the expected structure:
 * - nodes: Array of { id: string, note: string, ... }
 * - edges: Array of { source: string, target: string, ... }
 */
export function validateGraph(graph) {
  if (!graph || !Array.isArray(graph.nodes) || !Array.isArray(graph.edges)) {
    throw new Error('validateGraph: graph must have nodes and edges arrays');
  }

  const nodeIds = new Set();
  for (const node of graph.nodes) {
    if (!node || node.id === undefined || node.id === null) {
      throw new Error('validateGraph: every node must have an id');
    }
    if (nodeIds.has(node.id)) {
      throw new Error(`validateGraph: duplicate node id "${node.id}"`);
    }
    nodeIds.add(node.id);
  }

  for (const edge of graph.edges) {
    if (!nodeIds.has(edge.source) || !nodeIds.has(edge.target)) {
      throw new Error(
        `validateGraph: edge (${edge.source} -> ${edge.target}) references an unknown node`
      );
    }
  }
}