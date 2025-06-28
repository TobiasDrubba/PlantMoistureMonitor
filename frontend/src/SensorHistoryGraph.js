import React from "react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from "recharts";

// Helper to round ISO string to minute precision
function toMinutePrecision(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  d.setSeconds(0, 0);
  return d.toISOString().slice(0, 16); // 'YYYY-MM-DDTHH:mm'
}

// Helper to format date as DD.MM.YY
function formatDateDDMMYY(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = String(d.getFullYear()).slice(-2);
  return `${day}.${month}.${year}`;
}

// Helper to format date as DD.MM.YY HH:mm
function formatDateTimeDDMMYYHM(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = String(d.getFullYear()).slice(-2);
  const hour = String(d.getHours()).padStart(2, "0");
  const min = String(d.getMinutes()).padStart(2, "0");
  return `${day}.${month}.${year} ${hour}:${min}`;
}

// Helper to format date as HH:mm
function formatTimeHM(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  const hour = String(d.getHours()).padStart(2, "0");
  const min = String(d.getMinutes()).padStart(2, "0");
  return `${hour}:${min}`;
}

function SensorHistoryGraph({
  allData,
  timeframe,
  customFrom,
  customTo
}) {
  // Helper to check if custom range is <= 24h
  function isCustomRangeShort() {
    if (timeframe !== "custom" || !customFrom || !customTo) return false;
    const from = new Date(`${customFrom}T00:00:00`);
    const to = new Date(`${customTo}T23:59:59`);
    return (to - from) <= 24 * 60 * 60 * 1000;
  }

  // Compute min/max for all sensors
  const values = allData.flatMap(row => [
    Number(row.sensor1),
    Number(row.sensor2),
    Number(row.sensor3)
  ]);
  const dataMin = values.length ? Math.min(...values) : 0;
  const dataMax = values.length ? Math.max(...values) : 3000;
  const yMin = Math.floor(dataMin / 100) * 100;
  const yMax = Math.ceil(dataMax / 100) * 100;

  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart
        data={allData.map(row => {
          const t = toMinutePrecision(row.time);
          return {
            time: t,
            sensor1: Number(row.sensor1),
            sensor2: Number(row.sensor2),
            sensor3: Number(row.sensor3)
          };
        })}
        margin={{ top: 20, right: 30, left: 0, bottom: 5 }}
      >
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis
          dataKey="time"
          minTickGap={40}
          tickFormatter={
            (timeframe === "day") ||
            (timeframe === "custom" && isCustomRangeShort())
              ? (iso) => `${formatDateDDMMYY(iso)}\n${formatTimeHM(iso)}`
              : formatDateDDMMYY
          }
          tick={({ x, y, payload }) => {
            const showTime =
              (timeframe === "day") ||
              (timeframe === "custom" && isCustomRangeShort());
            if (!showTime) {
              return (
                <text
                  x={x}
                  y={y + 16}
                  textAnchor="middle"
                  fill="#666"
                  fontSize={14}
                >
                  {formatDateDDMMYY(payload.value)}
                </text>
              );
            }
            return (
              <g>
                <text
                  x={x}
                  y={y + 10}
                  textAnchor="middle"
                  fill="#666"
                  fontSize={14}
                >
                  {formatDateDDMMYY(payload.value)}
                </text>
                <text
                  x={x}
                  y={y + 24}
                  textAnchor="middle"
                  fill="#888"
                  fontSize={14}
                >
                  {formatTimeHM(payload.value)}
                </text>
              </g>
            );
          }}
        />
        <YAxis
          domain={[yMin, yMax]}
        />
        <Tooltip
          labelFormatter={formatDateTimeDDMMYYHM}
        />
        <Legend />
        <Line type="monotone" dataKey="sensor1" stroke="#8884d8" name="Sensor 1" dot={false} />
        <Line type="monotone" dataKey="sensor2" stroke="#82ca9d" name="Sensor 2" dot={false} />
        <Line type="monotone" dataKey="sensor3" stroke="#ff7300" name="Sensor 3" dot={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}

export default SensorHistoryGraph;
