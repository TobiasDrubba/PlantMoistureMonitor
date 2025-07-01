import React from "react";
import "./PlantDisplay.css";

function PlantDisplay({ viewMode, data = [], tooWet, tooDry, raw }) {
  if (viewMode === "table") {
    return (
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
            {data.map((moisture, idx) => {
              if (moisture === undefined || moisture === null) return null;
              const sensorId = idx + 1;
              const isTooWet = raw ? moisture < tooWet : moisture > tooWet;
              const isTooDry = raw ? moisture > tooDry : moisture < tooDry;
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
    );
  }

  // "box" mode
  return (
    <div className="plantsContainer">
      {data.map((moisture, idx) => {
        let plantEmoji;
        let statusText;
        const sensorId = idx + 1;
        const isWet = raw ? moisture < tooWet : moisture > tooWet;
        const isDry = raw ? moisture > tooDry : moisture < tooDry;
        if (isWet) {
          plantEmoji = "🌊";
          statusText = "Too wet!";
        } else if (isDry) {
          plantEmoji = "🏜️";
          statusText = "Too dry!";
        } else {
          plantEmoji = "🌱";
          statusText = "Perfect!";
        }
        return (
          <div className="box" key={sensorId}>
            <h3>Plant {sensorId}</h3>
            <div className="plant">{plantEmoji}</div>
            <div className="statusText">{statusText}</div>
            <p className="sensorValue">
              Sensor: {moisture}
            </p>
          </div>
        );
      })}
    </div>
  );
}

export default PlantDisplay;
