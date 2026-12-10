
import React from "react";
import ReactECharts from "echarts-for-react";
import type { MetricType } from "../../types/monitoring";

type HostMetricsState = Record<
    string,
    Record<MetricType, number>
>;

interface TopHostsBarChartProps {
    hostMetrics: HostMetricsState;
}

const TopHostsBarChart: React.FC<TopHostsBarChartProps> = ({
    hostMetrics,
}) => {
    const topHosts = Object.entries(hostMetrics)
        .map(([hostId, metrics]) => ({
            hostId,
            cpu: metrics.cpu,
        }))
        .sort((a, b) => b.cpu - a.cpu)
        .slice(0, 10);

    const option = {
        animation: false,
        animationDuration: 0,
        animationDurationUpdate: 0,
        title: {
            text: "Top 10 Hosts by CPU Usage",
            left: "left",
            textStyle: {
                fontSize: 16,
            },
        },
        tooltip: {
            trigger: "axis",
            axisPointer: {
                type: "shadow",
            },
            formatter: (params: any) => {
                const item = params[0];
                return `${item.name}<br/>CPU Usage: ${item.value.toFixed(2)}%`;
            },
        },
        grid: {
            left: 100,
            right: 30,
            top: 55,
            bottom: 30,
        },
        xAxis: {
            type: "value",
            name: "CPU Usage (%)",
            max: 100,
        },
        yAxis: {
            type: "category",
            inverse: true,
            data: topHosts.map((host) => host.hostId),
        },
        series: [
            {
                name: "CPU",
                type: "bar",
                data: topHosts.map((host) => host.cpu),
                barWidth: "55%",
                label: {
                    show: true,
                    position: "right",
                    formatter: "{c}%",
                },
            },
        ],
    };

    return (
        <ReactECharts
            option={option}
            style={{ height: "380px", width: "100%" }}
            notMerge={true}
        />
    );
};

export default TopHostsBarChart;
