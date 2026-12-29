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

  const token = process.env.WHATSAPP_TOKEN;
  const phoneNumberId = process.env.PHONE_NUMBER_ID;

  // Query members with pending/due contributions (adjust collection/fields to match your ledger)
  const snap = await db
    .collection("members")
    .where("status", "==", "due")
    .get();

  for (const doc of snap.docs) {
    const member = doc.data();
    if (!member.phone) continue;

    await axios.post(
      `https://graph.facebook.com/v21.0/${phoneNumberId}/messages`,
      {
        messaging_product: "whatsapp",
        to: member.phone,
        type: "template",
        template: {
          name: "ajo_payment_reminder",
          language: { code: "en" },
        },
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );
  }
};

export const config = {
  schedule: "0 7 * * *", // 07:00 UTC = 08:00 WAT
};