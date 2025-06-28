import React, { useEffect, useState } from "react";
import "./App.css";
import PlantDisplay from "./PlantDisplay";
// Add imports for recharts
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from "recharts";

// If you see "missing recharts", run: npm install recharts

function App() {
  const [readings, setReadings] = useState([]);
  const [timestamp, setTimestamp] = useState("");
  const [tooWet, setTooWet] = useState(300);
  const [tooDry, setTooDry] = useState(1700);
  const [loading, setLoading] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [allData, setAllData] = useState([]);
  const [timeframe, setTimeframe] = useState("day");
  const [customFrom, setCustomFrom] = useState("");
  const [customTo, setCustomTo] = useState("");

  const backend = process.env.REACT_APP_BACKEND_URL;

  // Helper to get ISO string for midnight of a date
  function getISODateString(date) {
    return date.toISOString().slice(0, 19);
  }

  // Fetch sensor data only once on mount
  useEffect(() => {
      fetch(`${backend}/latest`)
        .then((res) => res.json())
        .then((data) => {
          setReadings(data.readings || []);
          setTimestamp(data.timestamp || "");
          setLoading(false);
        });
  }, [backend]);

  // Fetch thresholds on load
  useEffect(() => {
    fetch(`${backend}/thresholds`)
      .then((res) => res.json())
      .then((data) => {
        setTooWet(data.too_wet);
        setTooDry(data.too_dry);
      });
  }, [backend]);

  // Fetch all data for the graph with timeframe
  useEffect(() => {
    let url = `${backend}/data`;
    let from, to;
    const now = new Date();
    if (timeframe === "month") {
      from = new Date(now);
      from.setMonth(now.getMonth() - 1);
      url += `?from=${encodeURIComponent(getISODateString(from))}`;
    } else if (timeframe === "week") {
      from = new Date(now);
      from.setDate(now.getDate() - 7);
      url += `?from=${encodeURIComponent(getISODateString(from))}`;
    } else if (timeframe === "day") {
      from = new Date(now);
      from.setDate(now.getDate() - 1);
      url += `?from=${encodeURIComponent(getISODateString(from))}`;
    } else if (timeframe === "custom" && customFrom && customTo) {
      url += `?from=${encodeURIComponent(customFrom)}&to=${encodeURIComponent(customTo)}`;
    }
    fetch(url)
      .then((res) => res.json())
      .then((data) => setAllData(data));
  }, [backend, timeframe, customFrom, customTo]);

  const saveThresholds = () => {
    fetch(`${backend}/thresholds`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ too_wet: tooWet, too_dry: tooDry }),
    })
      .then((res) => {
        if (res.ok) {
          alert("Thresholds saved!");
          setShowSettings(false);
        } else {
          alert("Failed to save thresholds");
        }
      })
      .catch(() => alert("Error saving thresholds"));
  };

  return (
    <div className="container">
      <button
        className="settingsButton"
        onClick={() => setShowSettings(true)}
        aria-label="Open settings"
      >
        ⚙️ Settings
      </button>

      <h1>🌿 Soil Moisture Monitor</h1>

      {loading ? (
        <p>Loading...</p>
      ) : (
        <div className="plantsContainer">
          {readings.map((reading) => (
            <PlantDisplay
              key={reading.sensor_id}
              sensorId={reading.sensor_id}
              moisture={reading.moisture}
              tooWet={tooWet}
              tooDry={tooDry}
              timestamp={timestamp}
            />
          ))}
        </div>
      )}

      {/* Interactive graph for sensor values over time */}
      <div style={{ width: "100%", height: 350, marginTop: 40 }}>
        <h2>Sensor History</h2>
        <div style={{ marginBottom: 10 }}>
          <label>
            Show:&nbsp;
            <select
              value={timeframe}
              onChange={e => setTimeframe(e.target.value)}
              style={{ fontSize: "1em" }}
            >
              <option value="day">Last Day</option>
              <option value="week">Last Week</option>
              <option value="month">Last Month</option>
              <option value="all">All</option>
              <option value="custom">Custom</option>
            </select>
          </label>
          {timeframe === "custom" && (
            <span style={{ marginLeft: 10 }}>
              From:{" "}
              <input
                type="datetime-local"
                value={customFrom}
                onChange={e => setCustomFrom(e.target.value)}
                style={{ fontSize: "1em" }}
              />
              &nbsp;To:{" "}
              <input
                type="datetime-local"
                value={customTo}
                onChange={e => setCustomTo(e.target.value)}
                style={{ fontSize: "1em" }}
              />
            </span>
          )}
        </div>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={allData.map(row => ({
              time: row.time,
              sensor1: Number(row.sensor1),
              sensor2: Number(row.sensor2),
              sensor3: Number(row.sensor3)
            }))}
            margin={{ top: 20, right: 30, left: 0, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="time" minTickGap={40} />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="sensor1" stroke="#8884d8" name="Sensor 1" dot={false} />
            <Line type="monotone" dataKey="sensor2" stroke="#82ca9d" name="Sensor 2" dot={false} />
            <Line type="monotone" dataKey="sensor3" stroke="#ff7300" name="Sensor 3" dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {showSettings && (
        <div
          className="modalOverlay"
          onClick={() => setShowSettings(false)}
          aria-modal="true"
          role="dialog"
        >
          <div
            className="modalContent"
            onClick={(e) => e.stopPropagation()}
          >
            <h2>⚙️</h2>
            <label>
              Too Wet if &lt;&nbsp;
              <input
                type="number"
                value={tooWet}
                onChange={(e) => setTooWet(Number(e.target.value))}
                className="input"
              />
            </label>
            <br />
            <label>
              Too Dry if &gt;&nbsp;
              <input
                type="number"
                value={tooDry}
                onChange={(e) => setTooDry(Number(e.target.value))}
                className="input"
              />
            </label>

            <div className="modalButtons">
              <button
                onClick={saveThresholds}
                className="saveButton"
                aria-label="Save settings"
              >
                Save
              </button>
              <button
                onClick={() => setShowSettings(false)}
                className="cancelButton"
                aria-label="Cancel settings"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;