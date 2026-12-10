
import { useEffect, useRef, useState } from "react";
import { socket } from "../services/socket";

import type {
  ChartPoint,
  ConnectionStatus,
  MetricBatch,
  MetricType,
} from "../types/monitoring";

type MetricsState = Record<MetricType, ChartPoint[]>;

const METRICS: MetricType[] = [
  "cpu",
  "memory",
  "disk",
  "network",
];

const MAX_POINTS = 60;
const FLUSH_INTERVAL = 500;

const createEmptyBuffer = (): Record<MetricType, ChartPoint[]> => ({
  cpu: [],
  memory: [],
  disk: [],
  network: [],
});

const createEmptyMetrics = (): MetricsState => ({
  cpu: [],
  memory: [],
  disk: [],
  network: [],
});

export function useMonitoringSocket() {
  const [metrics, setMetrics] =
    useState<MetricsState>(createEmptyMetrics);

  const [status, setStatus] =
    useState<ConnectionStatus>("connecting");

  const [totalReceived, setTotalReceived] = useState(0);
  const [lastSequence, setLastSequence] = useState(0);
  const [recoveryMessage, setRecoveryMessage] = useState("");

  // Refs persist across renders and socket reconnects
  const lastSequenceRef = useRef(0);
  const recoveryRequestedRef = useRef(false);

  const bufferRef = useRef(createEmptyBuffer());
  const streamIdRef = useRef<string | null>(null);

  useEffect(() => {
    function handleConnect() {
      setStatus("connected");

      // Ask backend to replay anything we missed
      recoveryRequestedRef.current = true;

      socket.emit("stream:resume", {
        lastSequence: lastSequenceRef.current,
        streamId: streamIdRef.current || undefined,
      });

      console.log(
        "Requesting stream resume after sequence:",
        lastSequenceRef.current
      );
    }

    function handleDisconnect() {
      setStatus("disconnected");
    }

    function handleBatch(batch: MetricBatch) {
      // Ignore invalid sequence numbers
      if (
        !Number.isSafeInteger(batch.sequence) ||
        batch.sequence <= 0
      ) {
        return;
      }

      // Detect backend restart / new stream session
      if (streamIdRef.current !== batch.streamId) {
        console.log("New stream detected:", batch.streamId);

        streamIdRef.current = batch.streamId;
        lastSequenceRef.current = 0;
        recoveryRequestedRef.current = false;

        bufferRef.current = createEmptyBuffer();

        setMetrics(createEmptyMetrics());
        setLastSequence(0);
        setTotalReceived(0);
      }

      const expectedSequence = lastSequenceRef.current + 1;

      // Ignore batches already processed
      if (batch.sequence <= lastSequenceRef.current) {
        console.log("Duplicate batch ignored:", batch.sequence);
        return;
      }

      // A sequence gap means we missed one or more batches
      if (batch.sequence > expectedSequence) {
        if (!recoveryRequestedRef.current) {
          recoveryRequestedRef.current = true;

          console.warn(
            `Sequence gap detected. Expected ${expectedSequence}, received ${batch.sequence}`
          );

          socket.emit("stream:resume", {
            lastSequence: lastSequenceRef.current,
          });
        }

        return;
      }

      // We have received the next expected batch
      recoveryRequestedRef.current = false;

      const groupedMetrics: Record<MetricType, number[]> = {
        cpu: [],
        memory: [],
        disk: [],
        network: [],
      };

      batch.data.forEach((item) => {
        groupedMetrics[item.metric].push(item.value);
      });

      METRICS.forEach((metric) => {
        const values = groupedMetrics[metric];

        if (values.length === 0) return;

        const average =
          values.reduce((sum, value) => sum + value, 0) /
          values.length;

        bufferRef.current[metric].push({
          timestamp: batch.timestamp,
          value: Number(average.toFixed(2)),
        });
      });

      // Update sequence only after successfully processing the batch
      lastSequenceRef.current = batch.sequence;

      setTotalReceived((previous) => previous + batch.total);
      setLastSequence(batch.sequence);
    }

    function handleResyncRequired(payload: {
      oldestSequence?: number;
      latestSequence: number;
      streamId: string;
      message?: string;
    }) {
      streamIdRef.current = payload.streamId;
      lastSequenceRef.current = payload.latestSequence;
      recoveryRequestedRef.current = false;
      
      console.log("UI switched to new stream:", payload.streamId);
      bufferRef.current = createEmptyBuffer();

      setMetrics(createEmptyMetrics());
      setLastSequence(payload.latestSequence);
      setRecoveryMessage(
        payload.message || "Stream restarted. Live data resumed."
      );
    }

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("metrics:batch", handleBatch);
    socket.on("stream:resync-required", handleResyncRequired);

    socket.connect();

    const flushTimer = window.setInterval(() => {
      const bufferedData = bufferRef.current;

      const hasData = METRICS.some(
        (metric) => bufferedData[metric].length > 0
      );

      if (!hasData) return;

      bufferRef.current = createEmptyBuffer();

      setMetrics((previous) => {
        const updated = { ...previous };

        METRICS.forEach((metric) => {
          updated[metric] = [
            ...previous[metric],
            ...bufferedData[metric],
          ].slice(-MAX_POINTS);
        });

        return updated;
      });
    }, FLUSH_INTERVAL);

    return () => {
      window.clearInterval(flushTimer);

      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("metrics:batch", handleBatch);
      socket.off("stream:resync-required", handleResyncRequired);

      socket.disconnect();
    };
  }, []);

  return {
    metrics,
    status,
    totalReceived,
    lastSequence,
    recoveryMessage,
  };
}
