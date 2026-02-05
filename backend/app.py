from flask import Flask, request, jsonify
from flask_cors import CORS
import vehicle_db
import sms_service
import plate_detector

app = Flask(__name__)
CORS(app)

@app.route("/api/v1/process-violation", methods=["POST"])
def process_violation():
    try:
        data = request.json
        # Allow manual entry or trigger ML detector
        plate_number = data.get("plate_number") or plate_detector.get_detected_plate()
        
        if not plate_number:
            return jsonify({"error": "No plate detected"}), 400

        owner = vehicle_db.get_vehicle_owner(plate_number)

        if not owner:
            return jsonify({
                "success": False,
                "message": f"Plate {plate_number} not found in National Registry.",
                "plate": plate_number
            }), 404

        # Generate the Chalan
        fine_amount = 500
        chalan_record = vehicle_db.create_chalan_record(plate_number, owner, fine_amount)

        # Trigger Notification
        sms_status = sms_service.send_sms(owner["phone"], chalan_record)

        return jsonify({
            "success": True,
            "data": chalan_record, # This goes straight to your Dashboard Card
            "notification_status": "Sent" if sms_status else "Failed"
        }), 201

    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route("/api/v1/recent-violations", methods=["GET"])
def get_violations():
    # This allows your dashboard to load all previous cards on refresh
    return jsonify(vehicle_db.violation_logs)

if __name__ == "__main__":
    app.run(port=5000, debug=True)