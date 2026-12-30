import axios from "axios";
import { initializeApp, cert, getApps } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

if (!getApps().length) {
  const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);
  initializeApp({ credential: cert(serviceAccount) });
}

const db = getFirestore();

export default async (req) => {
  const { next_run } = await req.json().catch(() => ({}));
  console.log("Running Ajo reminders. Next run:", next_run);

  const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const from = process.env.TWILIO_WHATSAPP_FROM || "whatsapp:+17372508034";

async function sendWhatsAppReminder(toE164, body) {
  const url = `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`;
  const auth = Buffer.from(`${accountSid}:${authToken}`).toString("base64");
  const params = new URLSearchParams({
    From: from,
    To: `whatsapp:${toE164}`,
    Body: body,
  });

  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: params,
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Twilio send failed");
  return data.sid;
}
  

  // Query members with pending/due contributions (adjust collection/fields to match your ledger)
  const snap = await db
    .collection("members")
    .where("status", "==", "due")
    .get();

  for (const doc of snap.docs) {
    const member = doc.data();
    if (!member.phone) continue;

    const toE164 = member.phone.startsWith("+")
      ? member.phone
      : `+234${member.phone.replace(/^0/, "")}`;

    const message = `Hi ${member.name || "there"}, this is a reminder that your Ajo contribution is due. Thank you!`;

    await sendWhatsAppReminder(toE164, message);
      
      
        
        
        
        
          
          
        
      
      
        
          
   }
};

export const config = {
  schedule: "0 7 * * *", // 07:00 UTC = 08:00 WAT
};       
        
    

  
};

export const config = {
  schedule: "0 7 * * *", // 07:00 UTC = 08:00 WAT
};
