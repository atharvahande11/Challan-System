import datetime
import uuid

# Mock Database
VEHICLE_REGISTRY = {
    "MH12AB1234": {"owner": "Atharva Hande", "phone": "+919999999999", "email": "rahul@example.com"},
    "MH14CD5678": {"owner": "Aryan Surve", "phone": "+919888888888", "email": "sneha@example.com"},
}

# This will store all issued chalans
violation_logs = []

def get_vehicle_owner(plate_number):
    return VEHICLE_REGISTRY.get(plate_number.upper())

def create_chalan_record(plate_number, owner_data, fine_amount):
    chalan_id = str(uuid.uuid4())[:8].upper()
    record = {
        "chalan_id": f"CHL-{chalan_id}",
        "timestamp": datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        "plate_number": plate_number,
        "owner_name": owner_data['owner'],
        "amount": fine_amount,
        "status": "ISSUED"
    }
    violation_logs.append(record)
    return record