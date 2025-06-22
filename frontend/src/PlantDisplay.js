import React from "react";
import "./PlantDisplay.css"; // optional for per-plant styles

function PlantDisplay({ sensorId, moisture, tooWet, tooDry, timestamp }) {
  let plantEmoji = "😐";
  let statusText = "Moderate moisture";

  if (moisture < tooWet) {
    plantEmoji = "🌊";
    statusText = "Too wet! Drainage needed!";
  } else if (moisture > tooDry) {
    plantEmoji = "🏜️";
    statusText = "Too dry! Water needed!";
  } else {
    plantEmoji = "🌱";
    statusText = "Plant is happy!";
  }

  return (
    <div className="box">
      <h2>Sensor {sensorId}</h2>
      <div className="plant">{plantEmoji}</div>
      <div className="statusText">{statusText}</div>
      <p>
        Moisture: <strong>{moisture}</strong>
      </p>
      <p>
        Last Updated: <strong>{timestamp || "-"}</strong>
      </p>
    </div>
  );
}

export default PlantDisplay;
