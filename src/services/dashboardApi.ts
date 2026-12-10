
export interface DashboardSummary {
  totalHosts: number;
  activeHosts: number;
  averageCpu: number;
  averageMemory: number;
  averageDisk: number;
  averageNetwork: number;
  timestamp: string;
}

export async function fetchDashboardSummary(): Promise<DashboardSummary> {
  const response = await fetch(
    "http://localhost:5555/api/v1/dashboard/summary"
  );

  if (!response.ok) {
    throw new Error("Failed to fetch dashboard summary");
  }

  return response.json();
}
