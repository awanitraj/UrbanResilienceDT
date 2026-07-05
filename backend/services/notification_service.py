import os
from pathlib import Path
from twilio.rest import Client
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")


def send_emergency_sms(scaled_risk_score: float, zone: str = "Shivaji Nagar") -> bool:

    account_sid = os.getenv("TWILIO_ACCOUNT_SID")
    auth_token = os.getenv("TWILIO_AUTH_TOKEN")
    from_number = os.getenv("TWILIO_PHONE_NUMBER")
    to_number = os.getenv("TARGET_PHONE_NUMBER")

    if not all([account_sid, auth_token, from_number, to_number]):
        print("❌ Missing Twilio credentials.")
        return False

    risk = int(scaled_risk_score * 100)

    # Keep message under 160 GSM characters
    message_body = (
        f"Flood Alert!\n"
        f"Zone: {zone}\n"
        f"Risk: {risk}%\n"
        f"Evacuate immediately.\n"
        f"Use nearest shelter."
    )

    print(f"Characters: {len(message_body)}")

    try:

        client = Client(account_sid, auth_token)

        message = client.messages.create(
            body=message_body,
            from_=from_number,
            to=to_number
        )

        print("✅ SMS Sent")
        print(message.sid)

        return True

    except Exception as e:

        print("❌", e)

        return False