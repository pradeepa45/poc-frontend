
import ReactECharts from "echarts-for-react";
import type { AggregatedMetricPoint } from "../../services/metricApi";

interface Props {
  data: AggregatedMetricPoint[];
}

export default function HistoricalCpuChart({ data }: Props) {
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
          <br/>Average: ${point.avg.toFixed(2)}%
          <br/>Minimum: ${point.min.toFixed(2)}%
          <br/>Maximum: ${point.max.toFixed(2)}%
        `;
      },
    },

    legend: {
      top: 5,
      data: ["Average CPU", "Min–Max Range"],
    },

    grid: {
      left: 55,
      right: 25,
      top: 55,
      bottom: 65,
    },

    xAxis: {
      type: "time",
      axisLabel: {
        hideOverlap: true,
        formatter: (value: number) => {
          const date = new Date(value);

          return data.length > 0 &&
            Date.parse(data[data.length - 1].timestamp) -
            Date.parse(data[0].timestamp) > 24 * 60 * 60 * 1000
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
      min: 0,
      max: 100,
      name: "CPU %",
      nameLocation: "middle",
      nameGap: 38,
    },

    dataZoom: [
      {
        type: "inside",
        filterMode: "none",
      },
      {
        type: "slider",
        height: 14,
        bottom: 15,
        showDetail: false,
        showDataShadow: false,
        brushSelect: false,
      },
    ],

    series: [
      {
        name: "Minimum Base",
        type: "line",
        stack: "cpu-range",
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
        stack: "cpu-range",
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
        name: "Average CPU",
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
      style={{ height: "420px", width: "100%" }}
      notMerge={true}
      lazyUpdate={true}
    />
  );
}
