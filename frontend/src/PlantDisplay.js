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

  const formatTimestamp = (ts) => {
    const date = new Date(ts);
    const pad = (n) => n.toString().padStart(2, "0");
    const yy = date.getFullYear().toString().slice(2);
    const mm = pad(date.getMonth() + 1);
    const dd = pad(date.getDate());
    const hh = pad(date.getHours() + 2);
    const min = pad(date.getMinutes());
    return `${hh}:${min} Uhr ${dd}.${mm}.${yy}`;
  };

  return (
    <div className="box">
      <h2>Sensor {sensorId}</h2>
      <div className="plant">{plantEmoji}</div>
      <div className="statusText">{statusText}</div>
      <p>
        Moisture: <strong>{moisture}</strong>
      </p>
      <p>
        {timestamp ? formatTimestamp(timestamp) : "-"}
      </p>
    </div>
  );
}

export default PlantDisplay;
