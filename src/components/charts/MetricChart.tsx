
import ReactECharts from "echarts-for-react";
import type { ChartPoint, MetricType } from "../../types/monitoring";

interface Props {
  title: string;
  metric: MetricType;
  data: ChartPoint[];
}

const metricConfig: Record<
  MetricType,
  { unit: string; color: string; max?: number }
> = {
  cpu: { unit: "%", color: "#2563eb", max: 100 },
  memory: { unit: "%", color: "#16a34a", max: 100 },
  disk: { unit: "%", color: "#d97706", max: 100 },
  network: { unit: "Mbps", color: "#9333ea" },
};

export default function MetricChart({
  title,
  metric,
  data,
}: Props) {
  const config = metricConfig[metric];

  const options = {
    animation: false,

    tooltip: {
      trigger: "axis",
      valueFormatter: (value: number) =>
        `${value} ${config.unit}`,
    },

    grid: {
      left: 50,
      right: 25,
      top: 25,
      bottom: 40,
    },

    xAxis: {
      type: "category",
      boundaryGap: false,
      data: data.map((point) =>
        new Date(point.timestamp).toLocaleTimeString()
      ),
    },

    yAxis: {
      type: "value",
      min: 0,
      ...(config.max !== undefined ? { max: config.max } : {}),
      axisLabel: {
        formatter: `{value} ${config.unit}`,
      },
    },

    series: [
      {
        name: title,
        type: "line",
        smooth: true,
        showSymbol: false,
        sampling: "lttb",
        lineStyle: {
          width: 2,
          color: config.color,
        },
        itemStyle: {
          color: config.color,
        },
        areaStyle: {
          opacity: 0.10,
          color: config.color,
        },
        data: data.map((point) => point.value),
      },
    ],
  };

  return (
    <div className="chart-panel">
      <div className="chart-heading">
        <h2>{title}</h2>
        <span>{data.length} readings</span>
      </div>

      <ReactECharts
        option={options}
        style={{ height: "280px", width: "100%" }}
        notMerge={true}
        lazyUpdate={true}
      />
    </div>
  );
}
