import os
from twilio.rest import Client
from dotenv import load_dotenv

load_dotenv(dotenv_path=".env")

account_sid = os.getenv("TWILIO_ACCOUNT_SID")
auth_token = os.getenv("TWILIO_AUTH_TOKEN")
from_number = os.getenv("TWILIO_PHONE_NUMBER")
to_number = os.getenv("TARGET_PHONE_NUMBER")

print(f"Checking keys... \nSID: {account_sid[:5]}*** \nFROM: {from_number} \nTO: {to_number}")

try:
    client = Client(account_sid, auth_token)
    message = client.messages.create(
        body="🚨 BINGO! Tera Twilio integration ekdum perfectly kaam kar raha hai!",
        from_=from_number,
        to=to_number
    )
    print(f"✅ SUCCESS! SMS Sent. SID: {message.sid}")
except Exception as e:
    print(f"❌ TWILIO ERROR: {e}")