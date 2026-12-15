# PlantMoistureMonitor

A small self-hosted dashboard for keeping houseplants alive. An ESP32 with capacitive soil moisture sensors
reports readings to a FastAPI backend once an hour; a React frontend shows the current state of each plant,
a history graph and a table, and the backend sends an email when a plant gets too dry.

## Features

- **Live overview:** latest reading per sensor with a dry / ok / wet status based on adjustable thresholds.
- **History:** interactive graph and table over a selectable time range, with raw or processed values.
- **Email alerts:** a notification is sent via SMTP whenever a reading crosses the "too dry" threshold.
- **Simple storage:** readings are appended to a CSV file, mounted as a Docker volume.
- **API key auth** for the sensor endpoint.

## Tech stack

| Layer    | Technologies |
|----------|--------------|
| Hardware | ESP32, capacitive soil moisture sensors (firmware not included in this repo) |
| Backend  | Python, FastAPI, Pydantic, CSV storage, SMTP mail |
| Frontend | React, Recharts |
| Infra    | Docker Compose, nginx reverse proxy |

```
backend/    # FastAPI app (main.py) and mail notifications (mail.py)
frontend/   # React single-page app, served by nginx, proxies /api to the backend
data/       # CSV data volume, helper scripts, Let's Encrypt root CA for the ESP32
bruno/      # Bruno API collection for manual testing
```

## Setup

Copy the env template and fill in the values.

```
cp backend/.env_template backend/.env
```

| Variable | Description |
|----------|-------------|
| `API_KEY` | Shared secret the ESP32 sends in the `X-API-Key` header |
| `MAIL_USER` | Gmail address used to send alerts |
| `MAIL_PW` | Gmail app password for `MAIL_USER` |
| `MAIL_RECIPIENT` | Address that receives the alerts |

Then start everything:

```
docker compose up -d --build
```

The dashboard is served on port 3000, and the API is reachable under `/api` on the same port.

## ESP32 interface

The firmware is not part of this repo. This is everything the device has to do to talk to the backend.

**Request:** once per hour, `POST /api/data_batch` (or `POST /data_batch` when talking to the backend directly on port 8000).

| Header | Value |
|--------|-------|
| `Content-Type` | `application/json` |
| `X-API-Key` | the `API_KEY` from `backend/.env` |

**Body:** one entry per sensor.

```json
{
  "readings": [
    { "sensor_id": 1, "moisture": 1374 },
    { "sensor_id": 2, "moisture": 1304 },
    { "sensor_id": 3, "moisture": 1455 }
  ]
}
```

- `sensor_id`: integer, starting at 1. Readings are sorted by this id on the server, and the dashboard and CSV
  currently expect sensors 1 to 3.
- `moisture`: the raw ADC value (ESP32, 12 bit, 0 to 4095). Higher means drier: the default thresholds are
  `too_wet` = 1000 and `too_dry` = 2000.
- No timestamp is sent. The server stamps each batch with the current UTC time, rounded to the minute.

**Responses:**

| Status | Meaning |
|--------|---------|
| `200` | `{"status": "received", "count": 3}` |
| `401` | wrong API key |
| `403` | `X-API-Key` header missing |
| `422` | body does not match the format above |

When the server uses HTTPS with a Let's Encrypt certificate, the ESP32 can verify it with the ISRG Root X1
certificate in `data/isrgrootx1.pem`.

Example with curl:

```
curl -X POST http://localhost:3000/api/data_batch \
  -H "Content-Type: application/json" \
  -H "X-API-Key: $API_KEY" \
  -d '{"readings":[{"sensor_id":1,"moisture":1374},{"sensor_id":2,"moisture":1304},{"sensor_id":3,"moisture":1455}]}'
```

## Other endpoints

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/latest` | most recent batch: `{"time": "...", "data": [s1, s2, s3]}` |
| `GET` | `/data?from=&to=` | all batches in an optional ISO 8601 time range |
| `GET` | `/thresholds` | current `too_wet` / `too_dry` values |
| `POST` | `/thresholds` | update the thresholds (kept in memory, reset on restart) |

## License

Licensed under the [PolyForm Noncommercial License 1.0.0](LICENSE). Free for personal, hobby, research and other non-commercial use.
