import csv

csv_path = "sensor_data.csv"

# Read all rows
with open(csv_path, "r", newline="") as f:
    rows = list(csv.reader(f))

# Skip header when modifying timestamps
header, data_rows = rows[0], rows[1:]
for row in data_rows:
    if row and not row[0].endswith("+00:00"):
        row[0] = row[0] + "+00:00"

# Write back to the same file
with open(csv_path, "w", newline="") as f:
    writer = csv.writer(f)
    writer.writerow(header)
    writer.writerows(data_rows)
