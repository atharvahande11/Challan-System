def send_sms(phone, chalan_data):
    """
    In Production: Integrate with Twilio or Vonage
    """
    message = (
        f"TRAFFIC ALERT: Chalan {chalan_data['chalan_id']} issued for {chalan_data['plate_number']}. "
        f"Reason: Blocking Emergency Vehicle. Fine: ₹{chalan_data['amount']}. "
        f"Pay at: gov.in/pay?id={chalan_data['chalan_id']}"
    )
    
    # Simulating API Call
    print(f"\n[SMS GATEWAY] Sending to {phone}...")
    print(f"[CONTENT] {message}\n")
    return True