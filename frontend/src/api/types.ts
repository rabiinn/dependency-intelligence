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
  dependents: number;
};
