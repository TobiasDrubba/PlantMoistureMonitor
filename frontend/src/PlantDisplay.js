import React from "react";
import "./PlantDisplay.css";

function PlantDisplay({ sensorId, moisture, tooWet, tooDry, timestamp }) {
  let plantEmoji;
  let statusText;

  if (moisture < tooWet) {
    plantEmoji = "🌊";
    statusText = "Too wet!";
  } else if (moisture > tooDry) {
    plantEmoji = "🏜️";
    statusText = "Too dry!";
  } else {
    plantEmoji = "🌱";
    statusText = "Perfect!";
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
      <h2>Plant {sensorId}</h2>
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
