
import React from "react";
import ReactECharts from "echarts-for-react";
import type { MetricType } from "../../types/monitoring";

type HostMetricsState = Record<
  string,
  Record<MetricType, number>
>;

interface HostHealthDonutChartProps {
  hostMetrics: HostMetricsState;
}

const HostHealthDonutChart: React.FC<HostHealthDonutChartProps> = ({
  hostMetrics,
}) => {
  const hosts = Object.values(hostMetrics);

  const healthy = hosts.filter((host) => host.cpu < 70).length;
  const warning = hosts.filter(
    (host) => host.cpu >= 70 && host.cpu < 90
  ).length;
  const critical = hosts.filter((host) => host.cpu >= 90).length;

  const option = {
    animation: false,
    title: {
      text: "Host Health Distribution",
      left: "center",
      textStyle: {
        fontSize: 16,
      },
    },
    tooltip: {
      trigger: "item",
      formatter: "{b}: {c} hosts ({d}%)",
    },
    legend: {
      bottom: 0,
      left: "center",
    },
    series: [
      {
        name: "Host Health",
        type: "pie",
        radius: ["45%", "70%"],
        center: ["50%", "52%"],
        avoidLabelOverlap: true,
        label: {
          show: true,
          formatter: "{b}\n{c}",
        },
        data: [
          { value: healthy, name: "Healthy" },
          { value: warning, name: "Warning" },
          { value: critical, name: "Critical" },
        ],
      },
    ],
  };

  return (
    <ReactECharts
      option={option}
      style={{ height: "350px", width: "100%" }}
      notMerge={true}
    />
  );
};

export default HostHealthDonutChart;
