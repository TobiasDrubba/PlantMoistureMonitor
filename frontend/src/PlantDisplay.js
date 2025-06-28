import React from "react";
import "./PlantDisplay.css";

function PlantDisplay({ sensorId, moisture, tooWet, tooDry }) {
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

  return (
    <div className="box">
      <h3>Plant {sensorId}</h3>
      <div className="plant">{plantEmoji}</div>
      <div className="statusText">{statusText}</div>
      <p className="sensorValue">
        Sensor: {moisture}
      </p>
    </div>
  );
}

export default PlantDisplay;
