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

  const backend = process.env.REACT_APP_BACKEND_URL;
  
  // Fetch sensor data
  useEffect(() => {
      const fetchLatest = () => {
          fetch(`${backend}/latest`)
              .then((res) => res.json())
              .then((data) => {
                setReadings(data.readings || []);
                setTimestamp(data.timestamp || "");
                setLoading(false);
              });
      }
      fetchLatest();
      const interval = setInterval(fetchLatest, 3100);
      return () => clearInterval(interval);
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

  // Fetch all data for the graph
  useEffect(() => {
    fetch(`${backend}/data`)
      .then((res) => res.json())
      .then((data) => setAllData(data));
  }, [backend]);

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