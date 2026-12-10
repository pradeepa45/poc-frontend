
import { useEffect, useState } from "react";
import { fetchHosts } from "../../services/hostApi";
import type { Host } from "../../services/hostApi";

interface Props {
  selectedHostId: string;
  onSelectHost: (host: Host) => void;
}

export default function HostInventory({
  selectedHostId,
  onSelectHost,
}: Props) {
  const [hosts, setHosts] = useState<Host[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadHosts() {
      try {
        setLoading(true);
        const response = await fetchHosts({ page: 1, limit: 100 });
        setHosts(response.data);
        setError("");
      } catch {
        setError("Unable to load hosts.");
      } finally {
        setLoading(false);
      }
    }

    loadHosts();
  }, []);

  const selectedHost = hosts.find(
    (host) => host.id === selectedHostId
  );

  return (
    <div className="host-selector">
      <label htmlFor="host-select">Select Host</label>

      {loading ? (
        <span>Loading hosts...</span>
      ) : error ? (
        <span className="error-text">{error}</span>
      ) : (
        <select
          id="host-select"
          value={selectedHostId}
          onChange={(event) => {
            const host = hosts.find(
              (item) => item.id === event.target.value
            );

            if (host) onSelectHost(host);
          }}
        >
          {hosts.map((host) => (
            <option key={host.id} value={host.id}>
              {host.name} ({host.id})
            </option>
          ))}
        </select>
      )}

      {selectedHost && (
        <span className="host-details">
          {selectedHost.environment} · {selectedHost.operatingSystem}
        </span>
      )}
    </div>
  );
}
