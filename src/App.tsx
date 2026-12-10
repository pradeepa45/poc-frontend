
import CpuChart from "./components/charts/CpuChart";
import { useMonitoringSocket } from "./hooks/useMonitoringSocket";
import "./App.css";

function App() {
  const {
    cpuData,
    status,
    totalReceived,
    lastSequence,
  } = useMonitoringSocket();

  const latestCPU =
    cpuData.length > 0
      ? cpuData[cpuData.length - 1].value
      : 0;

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
        <div className="card">
          <p>Average CPU</p>
          <h2>{latestCPU.toFixed(2)}%</h2>
        </div>

        <div className="card">
          <p>Messages Received</p>
          <h2>{totalReceived.toLocaleString()}</h2>
        </div>

        <div className="card">
          <p>Data Points</p>
          <h2>{cpuData.length}</h2>
        </div>

        <div className="card">
          <p>Last Batch</p>
          <h2>#{lastSequence}</h2>
        </div>
      </section>

      <section className="chart-panel">
        <div className="chart-header">
          <div>
            <h2>CPU Utilization</h2>
            <p>Average across 100 infrastructure hosts</p>
          </div>
          <span>Live · Last 60 readings</span>
        </div>

        <CpuChart data={cpuData} />
      </section>
    </main>
  );
}

export default App;
