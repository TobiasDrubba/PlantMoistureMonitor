import csv
import os
from typing import List
from fastapi import FastAPI, Security, HTTPException, Depends, Query
from fastapi.security.api_key import APIKeyHeader
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from datetime import datetime, timezone
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Get API key from environment variable
API_KEY = os.getenv("API_KEY")
if not API_KEY:
    raise Exception("API_KEY environment variable is not set")

app = FastAPI()

# The schema for extracting API key from headers
api_key_scheme = APIKeyHeader(name="X-API-Key")

async def validate_api_key(api_key: str = Security(api_key_scheme)):
    if api_key != API_KEY:
        raise HTTPException(
            status_code=401,
            detail="Invalid API Key"
        )
    return api_key

# Allow frontend access
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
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

# Store all data and latest moisture values and thresholds
latest_data = {
    "time": None,
    "sensor1": None,
    "sensor2": None,
    "sensor3": None
}

raw_thresholds = {
    "too_wet": 1000,
    "too_dry": 2000
}

thresholds = {
    "too_wet": 75,
    "too_dry": 55
}

CSV_FILE = "data/sensor_data.csv"
# Ensure CSV file has headers
if not os.path.exists(CSV_FILE):
    with open(CSV_FILE, mode='w', newline='') as f:
        writer = csv.writer(f)
        writer.writerow(["time", "sensor1", "sensor2", "sensor3"])

def convert_raw_data(raw_data):
    """
    Convert raw sensor data to moisture percentage.
    1200 -> 75%, 1800 -> 55% (linear scale)
    """
    def map_moisture(value):
        # Clamp the value between 1200 and 1800
        value = max(min(value, 1800), 1200)
        # Linear interpolation: 1200 = 75%, 1800 = 55%
        return round(75 - ((value - 1200) / (1800 - 1200)) * 20)

    for i in range(1, 4):
        sensor_key = f"sensor{i}"
        if sensor_key in raw_data:
            raw_value = int(raw_data[sensor_key])
            raw_data[sensor_key] = map_moisture(raw_value)

    return raw_data

def load_all_data_from_csv(filepath, from_time=None, to_time=None, raw=False):
    data = []
    if not os.path.exists(filepath):
        return data
    with open(filepath, newline='') as csvfile:
        reader = csv.DictReader(csvfile)
        for row in reader:
            if from_time or to_time:
                try:
                    # Parse as UTC, now only minute precision
                    row_time = datetime.fromisoformat(row["time"])
                    if row_time.tzinfo is None:
                        row_time = row_time.replace(tzinfo=timezone.utc)
                    else:
                        row_time = row_time.astimezone(timezone.utc)
                except Exception:
                    print(f"Skipping invalid row: {row}")
                    continue
                if from_time and row_time < from_time:
                    continue
                if to_time and row_time > to_time:
                    continue
            # Return raw or converted data
            if raw:
                data.append(row)
            else:
                data.append(convert_raw_data(row))
    return data

@app.post("/data_batch")
async def receive_sensor_data(
    batch: SensorBatch,
    api_key: str = Depends(validate_api_key)
):
    # Always use UTC time for storage, truncate to minute precision
    now = datetime.now(timezone.utc)
    timestamp = now.replace(second=0, microsecond=0).isoformat(timespec="minutes")
    latest_data["time"] = timestamp
    for r in batch.readings:
        latest_data[f"sensor{r.sensor_id}"] = r.moisture

    # Sort readings by sensor_id to match column order
    sorted_readings = sorted(batch.readings, key=lambda r: r.sensor_id)
    moisture_values = [r.moisture for r in sorted_readings]

    # Save to CSV
    with open(CSV_FILE, mode='a', newline='') as f:
        writer = csv.writer(f)
        writer.writerow([timestamp] + moisture_values)

    # Debug print
    for r in batch.readings:
        print(f"Sensor {r.sensor_id} Moisture: {r.moisture}")

    return {"status": "received", "count": len(batch.readings)}

@app.get("/latest")
def get_latest(raw: bool = Query(False)):
    if not latest_data["time"]:
        # On startup: load all data and set latest_data to last entry
        tmp = load_all_data_from_csv(CSV_FILE, raw=raw)
        if len(tmp) > 0:
            last_row = tmp[-1]
            latest_data["time"] = last_row["time"]
            latest_data["sensor1"] = last_row["sensor1"]
            latest_data["sensor2"] = last_row["sensor2"]
            latest_data["sensor3"] = last_row["sensor3"]
    if raw:
        return latest_data
    return convert_raw_data(latest_data.copy())

@app.get("/data")
def get_all_data(
    from_: str = Query(None, alias="from"),
    to: str = Query(None, alias="to"),
    raw: bool = Query(False)
):
    from_time = None
    to_time = None
    if from_:
        try:
            # Parse as UTC
            from_time = datetime.fromisoformat(from_)
            if from_time.tzinfo is None:
                from_time = from_time.replace(tzinfo=timezone.utc)
            else:
                from_time = from_time.astimezone(timezone.utc)
        except Exception:
            raise HTTPException(status_code=400, detail="Invalid 'from' datetime format")
    if to:
        try:
            to_time = datetime.fromisoformat(to)
            if to_time.tzinfo is None:
                to_time = to_time.replace(tzinfo=timezone.utc)
            else:
                to_time = to_time.astimezone(timezone.utc)
        except Exception:
            raise HTTPException(status_code=400, detail="Invalid 'to' datetime format")
    all_data = load_all_data_from_csv(CSV_FILE, from_time, to_time, raw=raw)
    return all_data

@app.get("/thresholds")
def get_thresholds(raw: bool = Query(False)):
    if raw:
        return raw_thresholds
    return thresholds

@app.post("/thresholds")
def update_thresholds(new: Thresholds, raw: bool = Query(False)):
    if raw:
        raw_thresholds["too_wet"] = new.too_wet
        raw_thresholds["too_dry"] = new.too_dry
        return {"status": "updated", "thresholds": raw_thresholds}
    thresholds["too_wet"] = new.too_wet
    thresholds["too_dry"] = new.too_dry
    return {"status": "updated", "thresholds": thresholds}

if __name__ == '__main__':
    import uvicorn
    uvicorn.run(app)