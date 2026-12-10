import ReactECharts from "echarts-for-react";
import type { AggregatedMetricPoint } from "../../services/metricApi";
import type { MetricType } from "../../types/monitoring";

interface Props {
  data: AggregatedMetricPoint[];
  metric: MetricType;
  onChartFinished: () => void;
}

const metricConfig = {
  cpu: {
    title: "CPU",
    unit: "%",
    max: 100,
  },
  memory: {
    title: "Memory",
    unit: "%",
    max: 100,
  },
  disk: {
    title: "Disk",
    unit: "%",
    max: 100,
  },
  network: {
    title: "Network Traffic",
    unit: "Mbps",
    max: null,
  },
};

export default function HistoricalCpuChart({
  data,
  metric,
  onChartFinished,
}: Props) {
  const config = metricConfig[metric];

  const isNetwork = metric === "network";

  const options = {
    animation: false,

    tooltip: {
      trigger: "axis",
      formatter: (params: any) => {
        const index = Array.isArray(params)
          ? params[0]?.dataIndex
          : params.dataIndex;

        const point = data[index];

        if (!point) return "";

        return `
          <strong>${new Date(point.timestamp).toLocaleString()}</strong>
          <br/>Average: ${point.avg.toFixed(2)} ${config.unit}
          <br/>Minimum: ${point.min.toFixed(2)} ${config.unit}
          <br/>Maximum: ${point.max.toFixed(2)} ${config.unit}
        `;
      },
    },

    legend: {
      top: 5,
      data: [`Average ${config.title}`, "Min–Max Range"],
    },

    grid: {
      left: 75,
      right: 35,
      top: 55,
      bottom: 75,
      containLabel: true,
    },

    xAxis: {
      type: "time",
      axisLabel: {
        hideOverlap: true,
        formatter: (value: number) => {
          const date = new Date(value);

          return data.length > 0 &&
            Date.parse(data[data.length - 1].timestamp) -
            Date.parse(data[0].timestamp) >
            24 * 60 * 60 * 1000
            ? date.toLocaleDateString([], {
              day: "2-digit",
              month: "short",
            })
            : date.toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            });
        },
      },
    },
    yAxis: {
      type: "value",
      min: (value: { min: number }) =>
        Math.max(0, Math.floor(value.min - 5)),
      max: (value: { max: number }) =>
        Math.min(100, Math.ceil(value.max + 5)),
      scale: isNetwork,
      name: `${config.title} (${config.unit})`,
      nameLocation: "middle",
      nameGap: 50,
      axisLabel: {
        formatter: (value: number) =>
          `${Number(value.toFixed(1))}`,
      },
    },

    dataZoom: [
      {
        id: "historical-inside-zoom",
        type: "inside",
        xAxisIndex: 0,
        zoomOnMouseWheel: true,
        moveOnMouseMove: true,
        moveOnMouseWheel: false,
        filterMode: "none",
        zoomLock: false,
      },
      {
        id: "historical-slider-zoom",
        type: "slider",
        xAxisIndex: 0,
        height: 18,
        bottom: 15,
        showDetail: true,
        showDataShadow: false,
        brushSelect: false,
        realtime: true,
        filterMode: "none",
      },
    ],

    series: [
      {
        name: "Minimum Base",
        type: "line",
        stack: "metric-range",
        symbol: "none",
        silent: true,
        lineStyle: { opacity: 0 },
        areaStyle: { opacity: 0 },
        data: data.map((point) => [
          Date.parse(point.timestamp),
          point.min,
        ]),
      },
      {
        name: "Min–Max Range",
        type: "line",
        stack: "metric-range",
        symbol: "none",
        silent: true,
        lineStyle: { opacity: 0 },
        areaStyle: {
          color: "#93c5fd",
          opacity: 0.35,
        },
        data: data.map((point) => [
          Date.parse(point.timestamp),
          Math.max(0, point.max - point.min),
        ]),
      },
      {
        name: `Average ${config.title}`,
        type: "line",
        smooth: true,
        showSymbol: false,
        z: 3,
        lineStyle: {
          color: "#2563eb",
          width: 2.5,
        },
        itemStyle: {
          color: "#2563eb",
        },
        data: data.map((point) => [
          Date.parse(point.timestamp),
          point.avg,
        ]),
      },
    ],
  };

  return (
    <ReactECharts
      option={options}
      style={{ height: "460px", width: "100%" }}
      notMerge={false}
      lazyUpdate={false}
      onEvents={{
        finished: () => onChartFinished?.(),
      }} />
  );
}
