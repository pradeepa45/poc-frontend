import ReactECharts from "echarts-for-react";

interface Props {
  title: string;
  value: number;
  unit?: string;
  higherIsBetter?: boolean;
}

export default function GaugeChart({
  title,
  value,
  unit = "%",
  higherIsBetter = false,
}: Props) {
  const rawValue = Number.isFinite(value) ? value : 0;
  const gaugeValue = Math.min(150, Math.max(0, rawValue));

  let statusColor = "#22c55e";
  let axisColor: Array<[number, string]>;

  if (higherIsBetter) {
    if (rawValue < 40) {
      statusColor = "#7f1d1d";
    } else if (rawValue < 70) {
      statusColor = "#ef4444";
    } else if (rawValue < 80) {
      statusColor = "#f59e0b";
    }

    axisColor = [
      [40 / 150, "#7f1d1d"],
      [70 / 150, "#ef4444"],
      [80 / 150, "#f59e0b"],
      [1, "#22c55e"],
    ];
  } else {
    if (rawValue > 100) {
      statusColor = "#7f1d1d";
    } else if (rawValue > 80) {
      statusColor = "#ef4444";
    } else if (rawValue > 70) {
      statusColor = "#f59e0b";
    }

    axisColor = [
      [40 / 150, "#22c55e"],
      [70 / 150, "#22c55e"],
      [80 / 150, "#f59e0b"],
      [100 / 150, "#ef4444"],
      [1, "#7f1d1d"],
    ];
  }

  const option = {
    series: [
      {
        type: "gauge",
        startAngle: 210,
        endAngle: -30,
        min: 0,
        max: 150,
        progress: {
          show: true,
          width: 12,
          itemStyle: {
            color: statusColor,
          },
        },
        axisLine: {
          lineStyle: {
            width: 12,
            color: axisColor,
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
          itemStyle: {
            color: statusColor,
          },
        },
        anchor: {
          show: true,
          size: 8,
        },
        title: {
          show: true,
          offsetCenter: [0, "90%"],
          fontSize: 13,
        },
        detail: {
          valueAnimation: false,
          formatter: `{value}${unit}`,
          fontSize: 23,
          fontWeight: "bold",
          offsetCenter: [0, "70%"],
          color: !higherIsBetter ? statusColor : "#000",
        },
        data: [
          {
            value: Number(gaugeValue.toFixed(2)),
            name: title,
            itemStyle: {
              color: statusColor,
            },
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
