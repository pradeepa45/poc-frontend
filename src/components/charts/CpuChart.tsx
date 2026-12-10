
import ReactECharts from "echarts-for-react";
import type { ChartPoint } from "../../types/monitoring";

interface Props {
  data: ChartPoint[];
}

export default function CpuChart({ data }: Props) {
  const options = {
    tooltip: {
      trigger: "axis",
    },
    grid: {
      left: 45,
      right: 25,
      top: 30,
      bottom: 35,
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
      max: 100,
      axisLabel: {
        formatter: "{value}%",
      },
    },
    series: [
      {
        name: "Average CPU",
        type: "line",
        smooth: true,
        showSymbol: false,
        data: data.map((point) => point.value),
        areaStyle: {
          opacity: 0.15,
        },
      },
    ],
  };

  return (
    <ReactECharts
      option={options}
      style={{ height: "350px", width: "100%" }}
      notMerge={true}
      lazyUpdate={true}
    />
  );
}
