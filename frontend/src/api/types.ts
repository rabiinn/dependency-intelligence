// These types mirror the Java DTOs in dependency-intelligence-api/.../dto

// GET /api/services/{id}/impact
export type ImpactResponse = {
  service: string;
  affectedServices: string[];
  affectedTeams: string[];
};

// GET /api/paths?from=…&to=…
export type PathResponse = {
  from: string;
  to: string;
  path: string[];
};

// GET /api/services/critical
export type ServiceCriticality = {
  service: string;
  team: string;
  criticality: string | null;
  dependents: number;
};

// GET /api/graph
export type GraphNode = {
  id: string;
  team: string;
  criticality: string | null;
};

export type GraphEdge = {
  from: string;
  to: string;
};

export type GraphResponse = {
  nodes: GraphNode[];
  edges: GraphEdge[];
};
