export interface GraphNode {
  id: string;
  note: string;
  radius?: number;
  fillColor?: string;
  strokeColor?: string;
  lineWidth?: number;
}

export interface GraphEdge {
  source: string;
  target: string;
  length?: number;
  strokeColor?: string;
  lineWidth?: number;
}

export interface GraphData {
  nodes: GraphNode[];
  edges: GraphEdge[];
}
