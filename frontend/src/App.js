import React, { useEffect, useState } from "react";
import "./App.css";
import PlantDisplay from "./PlantDisplay";
import SensorHistoryGraph from "./SensorHistoryGraph";

function App() {
  const [latest, setLatest] = useState([]);
  const [tooWet, setTooWet] = useState(300);
  const [tooDry, setTooDry] = useState(1700);
  const [loading, setLoading] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [allData, setAllData] = useState([]);
  const [timeframe, setTimeframe] = useState("day");
  const [customFrom, setCustomFrom] = useState("");
  const [customTo, setCustomTo] = useState("");
  const [viewMode, setViewMode] = useState("box"); // "box" or "table"
  const [showRawData, setShowRawData] = useState(false);

  const backend = process.env.REACT_APP_BACKEND_URL;

  // Helper to get ISO string for midnight of a date in UTC
  function getISODateString(date) {
    // Always use UTC for backend queries
    const d = new Date(date);
    return d.toISOString().slice(0, 19);
  }

  // Fetch sensor data only once on mount and when showRawData changes
  useEffect(() => {
      fetch(`${backend}/latest?raw=${showRawData}`)
        .then((res) => res.json())
        .then((data) => {
          setLatest(data);
          setLoading(false);
        });
  }, [backend, showRawData]);

  // Fetch thresholds on load and when showRawData changes
  useEffect(() => {
    fetch(`${backend}/thresholds?raw=${showRawData}`)
      .then((res) => res.json())
      .then((data) => {
        setTooWet(data.too_wet);
        setTooDry(data.too_dry);
      });
  }, [backend, showRawData]);

  // Fetch all data for the graph with timeframe and showRawData
  useEffect(() => {
    let url = `${backend}/data?raw=${showRawData}`;
    let from;
    const now = new Date();
    if (timeframe === "month") {
      from = new Date(now);
      from.setMonth(now.getMonth() - 1);
      url += `&from=${encodeURIComponent(getISODateString(from))}`;
    } else if (timeframe === "week") {
      from = new Date(now);
      from.setDate(now.getDate() - 7);
      url += `&from=${encodeURIComponent(getISODateString(from))}`;
    } else if (timeframe === "day") {
      from = new Date(now);
      from.setDate(now.getDate() - 1);
      url += `&from=${encodeURIComponent(getISODateString(from))}`;
    } else if (timeframe === "custom") {
      if (customFrom && customTo) {
        // Convert date input to ISO string for full day range
        const fromIso = `${customFrom}T00:00:00`;
        const toIso = `${customTo}T23:59:59`;
        url += `&from=${encodeURIComponent(fromIso)}&to=${encodeURIComponent(toIso)}`;
      } else {
        setAllData([]); // Clear data if custom range is incomplete
        return;
      }
    }
    fetch(url)
      .then((res) => res.json())
      .then((data) => setAllData(data));
  }, [backend, timeframe, customFrom, customTo, showRawData]);

  const saveThresholds = () => {
    fetch(`${backend}/thresholds?raw=${showRawData}`, {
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
        ⚙️
      </button>

      <h1>🌿 Plant Monitor</h1>

      {loading ? (
        <p>Loading...</p>
      ) : (
        viewMode === "box" ? (
          <div className="plantsContainer">
              <PlantDisplay
                key={1}
                sensorId={1}
                moisture={latest.sensor1}
                tooWet={tooWet}
                tooDry={tooDry}
                raw={showRawData}
              />
            <PlantDisplay
                key={2}
                sensorId={2}
                moisture={latest.sensor2}
                tooWet={tooWet}
                tooDry={tooDry}
                raw={showRawData}
              />
            <PlantDisplay
                key={3}
                sensorId={3}
                moisture={latest.sensor3}
                tooWet={tooWet}
                tooDry={tooDry}
                raw={showRawData}
              />

          </div>
        ) : (
          <div className="plantsTableWrapper">
            <table className="plantsTable">
              <thead>
                <tr>
                  <th>Plant</th>
                  <th>Status</th>
                  <th>Sensor Value</th>
                </tr>
              </thead>
              <tbody>
                {[1, 2, 3].map((sensorId) => {
                  const moisture = latest[`sensor${sensorId}`];
                  if (moisture === undefined || moisture === null) return null;
                  // Invert < and > if showRawData is false
                  const isTooWet = showRawData
                    ? moisture < tooWet
                    : moisture > tooWet;
                  const isTooDry = showRawData
                    ? moisture > tooDry
                    : moisture < tooDry;
                  let plantEmoji;
                  if (isTooWet) {
                    plantEmoji = "🌊";
                  } else if (isTooDry) {
                    plantEmoji = "🏜️";
                  } else {
                    plantEmoji = "🌱";
                  }
                  return (
                    <tr key={sensorId}>
                      <td>Plant {sensorId}</td>
                      <td>
                        <div style={{ fontSize: "2em", lineHeight: "1" }}>{plantEmoji}</div>
                      </td>
                      <td>{moisture}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )
      )}
      {/* View mode iOS-style toggle */}
      <div className="viewModeToggle">
        <span className="viewModeLabel">Table View</span>
        <label className="ios-switch">
          <input
            type="checkbox"
            checked={viewMode === "table"}
            onChange={e => setViewMode(e.target.checked ? "table" : "box")}
            aria-label="Toggle table/box view"
          />
          <span className="ios-slider"></span>
        </label>
      </div>
      {/* Toggle for raw data */}
      <div className="viewModeToggle">
        <span className="viewModeLabel">Raw Data</span>
        <label className="ios-switch">
          <input
            type="checkbox"
            checked={showRawData}
            onChange={e => setShowRawData(e.target.checked)}
            aria-label="Toggle raw/converted data"
          />
          <span className="ios-slider"></span>
        </label>
      </div>
      {/* Interactive graph for sensor values over time */}
      <div className="historyGraphContainer">
        <h2>History</h2>
        <div style={{ marginBottom: 10 }}>
          <label>
            &nbsp;
            <select
              value={timeframe}
              onChange={e => setTimeframe(e.target.value)}
              className="timeframeDropdown"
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
                type="date"
                value={customFrom}
                onChange={e => setCustomFrom(e.target.value)}
                style={{ fontSize: "1em" }}
              />
              &nbsp;To:{" "}
              <input
                type="date"
                value={customTo}
                onChange={e => setCustomTo(e.target.value)}
                style={{ fontSize: "1em" }}
              />
            </span>
          )}
        </div>
        <div className="historyGraphInner">
          <SensorHistoryGraph
            allData={allData}
            timeframe={timeframe}
            customFrom={customFrom}
            customTo={customTo}
            raw={showRawData}
          />
        </div>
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
            <h2>Settings</h2>
            <label>
              Too Wet if&nbsp;
              {showRawData ? "<" : ">"}
              &nbsp;
              <input
                type="number"
                value={tooWet}
                onChange={(e) => setTooWet(Number(e.target.value))}
                className="input"
              />
            </label>
            <br />
            <label>
              Too Dry if&nbsp;
              {showRawData ? ">" : "<"}
              &nbsp;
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
            {/* Timestamp display moved here */}
            <div style={{ marginTop: 16, fontSize: "0.95em", color: "#666" }}>
              Last sensor update:&nbsp;
              {latest.time
                ? (() => {
                    // Parse as UTC, display in local time
                    const date = new Date(latest.time);
                    const pad = (n) => n.toString().padStart(2, "0");
                    const yy = date.getFullYear().toString().slice(2);
                    const mm = pad(date.getMonth() + 1);
                    const dd = pad(date.getDate());
                    const hh = pad(date.getHours());
                    const min = pad(date.getMinutes());
                    return (
                      <>
                        <span>{dd}.{mm}.{yy} {hh}:{min} Uhr</span>
                      </>
                    );
                  })()
                : "-"}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
