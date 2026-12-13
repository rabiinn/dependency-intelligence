import axios from "axios";
import type { ImpactResponse, PathResponse, ServiceCriticality, GraphResponse } from "./types";

// An error from our API, with the HTTP status so the UI can react to it.
export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

// Turns an HTTP status into a message a user can understand.
function messageFor(status: number): string {
  switch (status) {
    case 400:
      return "That service name is not valid.";
    case 404:
      return "This service does not exist in the graph.";
    case 503:
      return "The graph database is not reachable right now.";
    default:
      return `Unexpected error (HTTP ${status}).`;
  }
}

// One configured axios instance for all API calls.
const api = axios.create({
  baseURL: "/api",
  timeout: 10_000,
});

// Convert every failed request into an ApiError with a readable message.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = axios.isAxiosError(error) ? (error.response?.status ?? 0) : 0;
    const message = status === 0 ? "Could not reach the API." : messageFor(status);
    return Promise.reject(new ApiError(status, message));
  },
);

export async function getServices(): Promise<string[]> {
  const { data } = await api.get<string[]>("/services");
  return data;
}

export async function getImpact(serviceId: string): Promise<ImpactResponse> {
  const { data } = await api.get<ImpactResponse>(`/services/${encodeURIComponent(serviceId)}/impact`);
  return data;
}

export async function getCriticalServices(): Promise<ServiceCriticality[]> {
  const { data } = await api.get<ServiceCriticality[]>("/services/critical");
  return data;
}

export async function getPath(from: string, to: string): Promise<PathResponse> {
  const { data } = await api.get<PathResponse>("/paths", { params: { from, to } });
  return data;
}

export async function getGraph(): Promise<GraphResponse> {
  const { data } = await api.get<GraphResponse>("/graph");
  return data;
}
