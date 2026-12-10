
import { useEffect, useState } from "react";

import MetricChart from "./components/charts/MetricChart";
import HistoricalMetrics from "./components/dashboard/HistoricalMetrics";
import HostInventory from "./components/dashboard/HostInventory";

import { useMonitoringSocket } from "./hooks/useMonitoringSocket";
import { fetchDashboardSummary } from "./services/dashboardApi";

import type { DashboardSummary } from "./services/dashboardApi";
import type { Host } from "./services/hostApi";
import type { MetricType } from "./types/monitoring";

import "./App.css";
import BenchmarkChart from "./components/charts/BenchMarkChart";
import GaugeChart from "./components/charts/GaugeChart";
import TopHostsBarChart from "./components/charts/TopHostsBarChart";
import HostHealthDonutChart from "./components/charts/HostHealthDonutChart";

const chartDefinitions: {
  metric: MetricType;
  title: string;
}[] = [
    { metric: "cpu", title: "CPU Utilization" },
    { metric: "memory", title: "Memory Utilization" },
    { metric: "disk", title: "Disk Utilization" },
    { metric: "network", title: "Network Traffic" },
  ];

const statusConfig = {
  connected: { label: "Connected", color: "#16a34a" },
  connecting: { label: "Connecting...", color: "#2563eb" },
  reconnecting: { label: "Reconnecting...", color: "#d97706" },
  disconnected: { label: "Disconnected", color: "#dc2626" },
};

function App() {
  const [selectedHostId, setSelectedHostId] =
    useState<string>("server-001");

  const [summary, setSummary] =
    useState<DashboardSummary | null>(null);

  const [summaryLoading, setSummaryLoading] = useState(true);
  const [summaryError, setSummaryError] = useState("");

  const {
    metrics,
    status,
    totalReceived,
    lastSequence,
    recoveryMessage,
    hostMetrics,
  } = useMonitoringSocket();

  const currentStatus = statusConfig[status];

  // Fetch dashboard summary
  useEffect(() => {
    async function loadSummary() {
      try {
        setSummaryLoading(true);
        setSummaryError("");

        const response = await fetchDashboardSummary();
        setSummary(response);
      } catch (error) {
        setSummaryError(
          error instanceof Error
            ? error.message
            : "Unable to load dashboard summary"
        );
      } finally {
        setSummaryLoading(false);
      }
    }

    loadSummary();
  }, []);

  const cards = [
    { label: "Average CPU", metric: "cpu" as const, unit: "%" },
    { label: "Average Memory", metric: "memory" as const, unit: "%" },
    { label: "Average Disk", metric: "disk" as const, unit: "%" },
    { label: "Network Traffic", metric: "network" as const, unit: "Mbps" },
  ];

  const getLatestValue = (metric: MetricType) => {
    const points = metrics[metric];

    return points.length
      ? points[points.length - 1].value
      : 0;
  };

  return (
    <main className="dashboard">
      <header className="header">
        <div>
          <h1>Infrastructure Monitoring</h1>
          <p>Real-time infrastructure performance</p>
        </div>
      </header>

      <div className="connection-status">
        <span
          className="status-dot"
          style={{ backgroundColor: currentStatus.color }}
        />

        <strong style={{ color: currentStatus.color }}>
          {currentStatus.label}
        </strong>

        {status === "reconnecting" && (
          <span>Attempting to restore connection...</span>
        )}

        {recoveryMessage && (
          <span className="recovery-message">
            {recoveryMessage}
          </span>
        )}
      </div>

      {summaryError && (
        <p className="error-text">{summaryError}</p>
      )}


      <section className="gauges-grid">
        <GaugeChart
          title="CPU Utilization"
          value={getLatestValue("cpu")}
        />

        <GaugeChart
          title="Memory Utilization"
          value={getLatestValue("memory")}
        />

        <GaugeChart
          title="Disk Utilization"
          value={getLatestValue("disk")}
        />

        <GaugeChart
          title="Network Traffic"
          value={getLatestValue("network")}
          unit=" Mbps"
          higherIsBetter
        />
      </section>

      <section className="cards">
        {cards.map((card) => (
          <div className="card" key={card.metric}>
            <p>{card.label}</p>
            <h2>
              {getLatestValue(card.metric).toFixed(2)}
              {card.unit}
            </h2>
          </div>
        ))}

        <div className="card">
          <p>Total Hosts</p>
          <h2>{summary?.totalHosts ?? 0}</h2>
        </div>

        <div className="card">
          <p>Active Hosts</p>
          <h2>{summary?.activeHosts ?? 0}</h2>
        </div>

        <div className="card">
          <p>Messages Received</p>
          <h2>{totalReceived.toLocaleString()}</h2>
        </div>

        <div className="card">
          <p>Last Batch</p>
          <h2>#{lastSequence}</h2>
        </div>
      </section>

      <HostHealthDonutChart hostMetrics={hostMetrics} />

      <section className="charts-grid">
        {chartDefinitions.map((chart) => (
          <MetricChart
            key={chart.metric}
            title={chart.title}
            metric={chart.metric}
            data={metrics[chart.metric]}
          />
        ))}
      </section>

      <TopHostsBarChart hostMetrics={hostMetrics} />

      <HostInventory
        selectedHostId={selectedHostId}
        onSelectHost={(host: Host) =>
          setSelectedHostId(host.id)
        }
      />

      <HistoricalMetrics hostId={selectedHostId} />
      <BenchmarkChart hostId={selectedHostId} metric="cpu" />
    </main>
  );
}

export default App;
