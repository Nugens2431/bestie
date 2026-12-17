import "server-only";
import { inr, orderNo } from "./format";

async function sendText(to: string, body: string) {
  const token = process.env.WHATSAPP_TOKEN;
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  if (!token || !phoneId) return;
  try {
    await fetch(`https://graph.facebook.com/v21.0/${phoneId}/messages`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ messaging_product: "whatsapp", to: to.replace(/\D/g, ""), type: "text", text: { body } }),
    });
  } catch (e) {
    console.error("[whatsapp]", e);
  }
}

const normalise = (p: string) => {
  const d = p.replace(/\D/g, "");
  return d.length === 10 ? `91${d}` : d;
};

export async function notifyOrderWhatsApp(o: { orderNumber: number; customerName: string; phone: string; total: number; city: string }) {
  const shop = process.env.SHOP_WHATSAPP_NUMBER;
  await Promise.all([
    sendText(normalise(o.phone), `Hi ${o.customerName}! 💖 Your Bestie order ${orderNo(o.orderNumber)} (${inr(o.total)}, paid) is confirmed. We'll share tracking once it ships.`),
    shop ? sendText(shop, `🛍️ New order ${orderNo(o.orderNumber)} · ${inr(o.total)} · Paid · ${o.customerName}, ${o.city}`) : Promise.resolve(),
  ]);
}
