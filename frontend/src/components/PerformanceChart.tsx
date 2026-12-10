"use client";

import React from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { Line, Bar } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface PerformanceChartProps {
  trendData: { date: string; score: number }[];
  volumeData: { exercise: string; volume: number }[];
}

export default function PerformanceChart({ trendData, volumeData }: PerformanceChartProps) {
  // Line chart settings for Performance Score Trend
  const lineData = {
    labels: trendData.map((d) => d.date),
    datasets: [
      {
        label: "Performance Score",
        data: trendData.map((d) => d.score),
        borderColor: "#E8492A", // Iron Orange
        backgroundColor: "rgba(232, 73, 42, 0.1)",
        tension: 0.3,
        fill: true,
        pointBackgroundColor: "#F5D033", // Chalk Yellow points
        pointBorderColor: "#E8492A",
        pointHoverRadius: 8,
      },
    ],
  };

  const lineOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: "#1F2226",
        titleColor: "#FFFFFF",
        bodyColor: "#F5D033",
        borderColor: "#2D3139",
        borderWidth: 1,
      },
    },
    scales: {
      x: {
        grid: {
          color: "#2D3139",
        },
        ticks: {
          color: "#9CA3AF",
          font: {
            family: "var(--font-ibm-sans)",
          },
        },
      },
      y: {
        grid: {
          color: "#2D3139",
        },
        ticks: {
          color: "#9CA3AF",
          font: {
            family: "var(--font-ibm-sans)",
          },
        },
      },
    },
  };

  // Bar chart settings for Exercise Volume
  const barData = {
    labels: volumeData.map((d) => d.exercise),
    datasets: [
      {
        label: "Total Volume (kg)",
        data: volumeData.map((d) => d.volume),
        backgroundColor: "rgba(245, 208, 51, 0.85)", // Chalk Yellow bars
        hoverBackgroundColor: "#F5D033",
        borderRadius: 4,
        borderWidth: 0,
      },
    ],
  };

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: "#1F2226",
        titleColor: "#FFFFFF",
        bodyColor: "#E8492A",
        borderColor: "#2D3139",
        borderWidth: 1,
      },
    },
    scales: {
      x: {
        grid: {
          display: false,
        },
        ticks: {
          color: "#9CA3AF",
          font: {
            family: "var(--font-ibm-sans)",
          },
        },
      },
      y: {
        grid: {
          color: "#2D3139",
        },
        ticks: {
          color: "#9CA3AF",
          font: {
            family: "var(--font-ibm-sans)",
          },
        },
      },
    },
  };

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "24px", width: "100%" }}>
      {/* Performance Score Trend */}
      <div
        style={{
          backgroundColor: "var(--card-bg)",
          border: "1px solid var(--card-border)",
          borderRadius: "12px",
          padding: "20px",
          height: "320px",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <h3 style={{ fontSize: "1.1rem", marginBottom: "16px", color: "var(--text-bright)" }}>
          Performance Score Trend
        </h3>
        <div style={{ flex: 1, position: "relative" }}>
          {trendData.length > 0 ? (
            <Line data={lineData} options={lineOptions} />
          ) : (
            <div style={{ display: "flex", height: "100%", alignItems: "center", justifyContent: "center", color: "var(--text-muted)", fontSize: "0.875rem" }}>
              No score history. Log workouts to populate trend data.
            </div>
          )}
        </div>
      </div>

      {/* Exercise Volume Bar Chart */}
      <div
        style={{
          backgroundColor: "var(--card-bg)",
          border: "1px solid var(--card-border)",
          borderRadius: "12px",
          padding: "20px",
          height: "320px",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <h3 style={{ fontSize: "1.1rem", marginBottom: "16px", color: "var(--text-bright)" }}>
          Exercise Volume Breakdown
        </h3>
        <div style={{ flex: 1, position: "relative" }}>
          {volumeData.length > 0 ? (
            <Bar data={barData} options={barOptions} />
          ) : (
            <div style={{ display: "flex", height: "100%", alignItems: "center", justifyContent: "center", color: "var(--text-muted)", fontSize: "0.875rem" }}>
              No volume logs. Log workouts to view stats.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
