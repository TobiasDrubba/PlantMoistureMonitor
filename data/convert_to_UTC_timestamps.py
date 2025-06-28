import csv

csv_path = "sensor_data.csv"

# Read all rows
with open(csv_path, "r", newline="") as f:
    rows = list(csv.reader(f))

# Add +00:00 to timestamps if not already present
for row in rows:
    if row and not row[0].endswith("+00:00"):
        row[0] = row[0] + "+00:00"

# Write back to the same file
with open(csv_path, "w", newline="") as f:
    writer = csv.writer(f)
    writer.writerows(rows)

