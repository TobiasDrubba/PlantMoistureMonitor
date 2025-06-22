from typing import List
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from datetime import datetime

app = FastAPI()

# Allow frontend access
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # You can restrict this to your frontend's origin
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class Thresholds(BaseModel):
    too_wet: int
    too_dry: int

class SensorReading(BaseModel):
    sensor_id: int
    moisture: int

class SensorBatch(BaseModel):
    readings: List[SensorReading]

# Store latest moisture values and thresholds
latest_data = {
    "readings": [],
    "timestamp": None
}

thresholds = {
    "too_wet": 1000,
    "too_dry": 2000
}

@app.post("/data_batch")
async def receive_sensor_data(batch: SensorBatch):
    latest_data["readings"] = [
        {"sensor_id": r.sensor_id, "moisture": r.moisture} for r in batch.readings
    ]
    latest_data["timestamp"] = datetime.now().isoformat()
    for r in batch.readings:
        print(f"Sensor {r.sensor_id} Moisture: {r.moisture}")
    return {"status": "received", "count": len(batch.readings)}

@app.get("/latest")
def get_latest():
    return latest_data

@app.get("/thresholds")
def get_thresholds():
    return thresholds

@app.post("/thresholds")
def update_thresholds(new: Thresholds):
    thresholds["too_wet"] = new.too_wet
    thresholds["too_dry"] = new.too_dry
    return {"status": "updated", "thresholds": thresholds}
