import React from "react";
import "./PlantDisplay.css";

function PlantDisplay({ sensorId, moisture, tooWet, tooDry, raw }) {
  let plantEmoji;
  let statusText;

  let isWet = raw ? moisture < tooWet : moisture > tooWet;
  let isDry = raw ? moisture > tooDry : moisture < tooDry;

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
