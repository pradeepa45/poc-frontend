
import MetricChart from "./components/charts/MetricChart";
import { useMonitoringSocket } from "./hooks/useMonitoringSocket";
import HistoricalMetrics from "./components/dashboard/HistoricalMetrics";
import {useState} from "react";

import type { MetricType } from "./types/monitoring";

import "./App.css";
import type { Host } from "./services/hostApi";
import HostInventory from "./components/dashboard/HostInventory";


const chartDefinitions: {
  metric: MetricType;
  title: string;
}[] = [
  { metric: "cpu", title: "CPU Utilization" },
  { metric: "memory", title: "Memory Utilization" },
  { metric: "disk", title: "Disk Utilization" },
  { metric: "network", title: "Network Traffic" },
];

function App() {
  const [selectedHostId, setSelectedHostId] = useState<string>("server-001");
  const {
    metrics,
    status,
    totalReceived,
    lastSequence,
  } = useMonitoringSocket();

  const getLatestValue = (metric: MetricType) => {
    const points = metrics[metric];

    return points.length
      ? points[points.length - 1].value
      : 0;
  };

  const cards = [
    { label: "Average CPU", metric: "cpu" as const, unit: "%" },
    { label: "Average Memory", metric: "memory" as const, unit: "%" },
    { label: "Average Disk", metric: "disk" as const, unit: "%" },
    { label: "Network Traffic", metric: "network" as const, unit: "Mbps" },
  ];

  return (
    <main className="dashboard">
      <header className="header">
        <div>
          <h1>Infrastructure Monitoring</h1>
          <p>Real-time infrastructure performance</p>
        </div>

        <div className={`connection ${status}`}>
          <span className="status-dot" />
          {status}
        </div>
      </header>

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
          <p>Messages Received</p>
          <h2>{totalReceived.toLocaleString()}</h2>
        </div>

        <div className="card">
          <p>Last Batch</p>
          <h2>#{lastSequence}</h2>
        </div>
      </section>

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
      <HostInventory selectedHostId={selectedHostId} onSelectHost={(host:Host)=>setSelectedHostId(host.id)} />
      <HistoricalMetrics hostId={selectedHostId} />
    </main>
  );
}

export default App;
