import { backendUrl } from "../utils/backendUrl";

export interface Host {
  id: string;
  name: string;
  operatingSystem: "Linux" | "Windows";
  environment: "Production" | "Staging" | "Development";
}

export interface HostsResponse {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  data: Host[];
}

interface HostFilters {
  page?: number;
  limit?: number;
  search?: string;
  operatingSystem?: string;
  environment?: string;
}

export async function fetchHosts(
  filters: HostFilters = {}
): Promise<HostsResponse> {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== "") {
      params.set(key, String(value));
    }
  });

  const response = await fetch(
    `${backendUrl()}/api/v1/hosts?${params.toString()}`
  );

  if (!response.ok) {
    throw new Error("Failed to fetch hosts");
  }

  return response.json() as Promise<HostsResponse>;
}
