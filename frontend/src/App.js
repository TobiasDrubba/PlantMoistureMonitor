import React, { useEffect, useState } from "react";
import "./App.css";
import PlantDisplay from "./PlantDisplay";

function App() {
  const [readings, setReadings] = useState([]);
  const [timestamp, setTimestamp] = useState("");
  const [tooWet, setTooWet] = useState(300);
  const [tooDry, setTooDry] = useState(1700);
  const [loading, setLoading] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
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
            <h2>⚙️ Settings</h2>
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