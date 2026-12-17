import "server-only";
import { Resend } from "resend";
import { BRAND, POLICY } from "./constants";
import { inr, orderNo } from "./format";

type MailOrder = {
  id: string;
  orderNumber: number;
  customerName: string;
  email: string;
  phone: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  pincode: string;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  items: { name: string; size: string | null; color: string | null; price: number; quantity: number }[];
};

async function send(to: string, subject: string, html: string) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return;
  try {
    await new Resend(key).emails.send({ from: process.env.EMAIL_FROM || `${BRAND.name} <onboarding@resend.dev>`, to, subject, html });
  } catch (e) {
    console.error("[email]", e);
  }
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function orderHtml(o: MailOrder, intro: string) {
  const rows = o.items
    .map(
      (i) =>
        `<tr><td style="padding:8px 0;border-bottom:1px solid #eadbd1">${esc(i.name)}${i.size ? ` · ${esc(i.size)}` : ""}${i.color ? ` · ${esc(i.color)}` : ""} × ${i.quantity}</td><td style="padding:8px 0;border-bottom:1px solid #eadbd1;text-align:right">${inr(i.price * i.quantity)}</td></tr>`,
    )
    .join("");
  const payLine = `<p style="margin:0 0 16px">Payment: <b>Paid online</b> (${inr(o.total)}).</p>`;
  return `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#2a1a14;background:#fbf6f2;padding:28px;border-radius:12px">
  <h1 style="font-family:Georgia,serif;color:#a50f16;margin:0 0 4px">${BRAND.name}</h1>
  <p style="margin:0 0 20px;color:#6b5148">${intro}</p>
  <h2 style="font-size:16px;margin:0 0 8px">Order ${orderNo(o.orderNumber)}</h2>
  ${payLine}
  <table style="width:100%;border-collapse:collapse;font-size:14px">${rows}
  <tr><td style="padding-top:10px">Subtotal</td><td style="text-align:right;padding-top:10px">${inr(o.subtotal)}</td></tr>
  ${o.discount ? `<tr><td>Bestie Offer</td><td style="text-align:right">−${inr(o.discount)}</td></tr>` : ""}
  <tr><td>Shipping</td><td style="text-align:right">${o.shipping ? inr(o.shipping) : "Free"}</td></tr>
  <tr><td style="font-weight:bold;padding-top:6px">Total</td><td style="text-align:right;font-weight:bold;padding-top:6px">${inr(o.total)}</td></tr></table>
  <p style="margin:20px 0 4px;font-size:14px"><b>Ship to:</b> ${esc(o.customerName)}, ${esc(o.line1)}${o.line2 ? ", " + esc(o.line2) : ""}, ${esc(o.city)}, ${esc(o.state)} ${esc(o.pincode)} · ${esc(o.phone)}</p>
  <p style="margin:20px 0 0;font-size:13px;color:#6b5148">We dispatch within ${POLICY.dispatchDays} and share tracking by email & WhatsApp. Size exchange requests within ${POLICY.exchangeDays} days of delivery — see ${BRAND.siteUrl}/returns. Questions? WhatsApp us on ${BRAND.phone} or reply to this email.</p></div>`;
}

export async function sendOrderEmails(o: MailOrder) {
  await Promise.all([
    send(o.email, `Your Bestie order ${orderNo(o.orderNumber)} is confirmed`, orderHtml(o, `Hi ${esc(o.customerName)}, thank you for shopping with us! We're packing your order with love.`)),
    process.env.SHOP_NOTIFY_EMAIL
      ? send(process.env.SHOP_NOTIFY_EMAIL, `New order ${orderNo(o.orderNumber)} · ${inr(o.total)} · Paid`, orderHtml(o, "A new order just came in."))
      : Promise.resolve(),
  ]);
}

export async function sendStatusEmail(o: { email: string; customerName: string; orderNumber: number; status: string; trackingNumber?: string | null; courier?: string | null }) {
  const track = o.trackingNumber ? `<p>Tracking: <b>${esc(o.courier || "")} ${esc(o.trackingNumber)}</b></p>` : "";
  await send(
    o.email,
    `Order ${orderNo(o.orderNumber)} is ${o.status.toLowerCase()}`,
    `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#2a1a14;background:#fbf6f2;padding:28px;border-radius:12px"><h1 style="font-family:Georgia,serif;color:#a50f16;margin:0 0 12px">${BRAND.name}</h1><p>Hi ${esc(o.customerName)}, your order <b>${orderNo(o.orderNumber)}</b> is now <b>${o.status.toLowerCase()}</b>.</p>${track}</div>`,
  );
}
