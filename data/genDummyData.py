import csv
import random
from datetime import datetime, timedelta, timezone

# Generate dummy sensor data
def generate_sensor_data():
    data = []
    current_time = datetime(2025, 4, 5, 9, 31, tzinfo=timezone.utc)  # minute precision
    sensor1, sensor2, sensor3 = 1000, 1000, 1000
    rising = True
    fall_time = current_time + timedelta(hours=48)

    for _ in range(2000):
        if rising and current_time >= fall_time:
            rising = False

        if rising:
            sensor1 += random.randint(15, 20)
            sensor2 += random.randint(15, 20)
            sensor3 += random.randint(15, 20)
        else:
            sensor1 = random.randint(1000, 1100)
            sensor2 = random.randint(1000, 1100)
            sensor3 = random.randint(1000, 1100)
            rising = True
            fall_time = current_time + timedelta(hours=48)

        # Store timestamp with minute precision only
        data.append([
            current_time.isoformat(timespec="minutes"),
            sensor1,
            sensor2,
            sensor3
        ])
        current_time += timedelta(hours=1)

    return data

# Write data to CSV
with open('sensor_data.csv', mode='w', newline='') as file:
    writer = csv.writer(file)
    writer.writerow(['time', 'sensor1', 'sensor2', 'sensor3'])
    writer.writerows(generate_sensor_data())