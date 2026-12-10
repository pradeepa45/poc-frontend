import ReactECharts from "echarts-for-react";

interface Props {
  title: string;
  value: number;
  unit?: string;
}

export default function GaugeChart({
  title,
  value,
  unit = "%",
}: Props) {
  const safeValue = Math.min(100, Math.max(0, value));

  const option = {
    series: [
      {
        type: "gauge",
        startAngle: 210,
        endAngle: -30,
        min: 0,
        max: 100,
        progress: {
          show: true,
          width: 12,
        },
        axisLine: {
          lineStyle: {
            width: 12,
          },
        },
        axisTick: {
          show: false,
        },
        splitLine: {
          length: 10,
          lineStyle: {
            width: 2,
          },
        },
        axisLabel: {
          distance: 18,
          fontSize: 10,
        },
        pointer: {
          show: true,
          length: "60%",
          width: 4,
        },
        anchor: {
          show: true,
          size: 8,
        },
        title: {
          show: true,
          offsetCenter: [0, "75%"],
          fontSize: 13,
        },
        detail: {
          valueAnimation: false,
          formatter: `{value}${unit}`,
          fontSize: 23,
          fontWeight: "bold",
          offsetCenter: [0, "45%"],
        },
        data: [
          {
            value: Number(safeValue.toFixed(2)),
            name: title,
          },
        ],
      },
    ],
  };

  return (
    <div className="gauge-chart">
      <ReactECharts
        option={option}
        style={{ height: "220px", width: "100%" }}
        notMerge={true}
        lazyUpdate={true}
      />
    </div>
  );
}
