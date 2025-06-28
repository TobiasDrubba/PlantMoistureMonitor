import csv
from datetime import datetime

INPUT_FILE = "sensor_data.csv"

# Read all rows and reformat timestamps
with open(INPUT_FILE, newline='') as infile:
    reader = csv.reader(infile)
    rows = list(reader)

header = rows[0]
data_rows = rows[1:]

for row in data_rows:
    if not row or not row[0]:
        continue
    try:
        dt = datetime.fromisoformat(row[0])
        new_ts = dt.replace(second=0, microsecond=0).isoformat(timespec="minutes")
        row[0] = new_ts
    except Exception:
        pass

# Write back to the same file
with open(INPUT_FILE, mode='w', newline='') as outfile:
    writer = csv.writer(outfile)
    writer.writerow(header)
    writer.writerows(data_rows)

print(f"Timestamps reformatted in-place in {INPUT_FILE}")
