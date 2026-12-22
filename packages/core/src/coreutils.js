/**
 * Validates that a graph object has the expected structure:
 * - nodes: Array of { id: string, note: string, ... }
 * - edges: Array of { source: string, target: string, ... }
 */
export function validateGraph(graph) {
  if (!graph || typeof graph !== 'object') {
    throw new Error(`Invalid graph: expected an object, got ${typeof graph}`);
  }
  if (!Array.isArray(graph.nodes)) {
    throw new Error('Invalid graph: "nodes" must be an array');
  }
  if (!Array.isArray(graph.edges)) {
    throw new Error('Invalid graph: "edges" must be an array');
  }

  for (const node of graph.nodes) {
    if (typeof node?.id !== 'string' || typeof node?.note !== 'string') {
      throw new Error(
        `Invalid node: each node must have string "id" and "note" fields (got ${JSON.stringify(node)})`
      );
    }
  }

  for (const edge of graph.edges) {
    if (typeof edge?.source !== 'string' || typeof edge?.target !== 'string') {
      throw new Error(
        `Invalid edge: each edge must have string "source" and "target" fields (got ${JSON.stringify(edge)})`
      );
    }
  }
}