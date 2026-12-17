import type { Metadata } from "next";
import PolicyPage from "@/components/site/PolicyPage";
import { BRAND, POLICY } from "@/lib/constants";

export const metadata: Metadata = { title: "Terms & Conditions" };

export default function Page() {
  return (
    <PolicyPage
      path="/terms"
      title="Terms & Conditions"
      intro={`These terms apply to all purchases on this website, which is operated by ${BRAND.legalName}, ${BRAND.address}. By placing an order you agree to them.`}
      sections={[
        { h: "Orders & payment", p: [
          "Prices are in Indian Rupees and include applicable taxes. Shipping charges are shown at checkout before payment.",
          "All orders are prepaid online through Razorpay (UPI, cards, net banking and wallets). Cash on Delivery is not available.",
          "An order is confirmed only after payment succeeds. We may cancel an order if an item is out of stock, a price was listed wrongly, or the payment cannot be verified; any amount paid is refunded in full.",
        ] },
        { h: "Offers", p: ["The Bestie Offer and other discounts are applied automatically in the bag. Offers cannot be combined unless stated, and may change or end without notice. Offers do not apply to orders already placed."] },
        { h: "Products", p: ["We try to show colours and details accurately, but slight variations due to screen settings, lighting and handcrafted processes are normal. Size charts are a guide; please message us if you need help with fit."] },
        { h: "Shipping, exchanges & refunds", p: ["Delivery, exchanges, cancellations and refunds are governed by our Shipping & Delivery, Returns & Exchange and Cancellation & Refund policies, which form part of these terms."] },
        { h: "Accounts", p: ["You are responsible for keeping your login details safe and for activity on your account. Please give accurate contact and delivery details."] },
        { h: "Intellectual property", p: [`All content on this site, including photos, logos and text, belongs to ${BRAND.legalName} and may not be copied or used without permission.`] },
        { h: "Liability", p: ["Our liability for any order is limited to the amount paid for that order. We are not liable for delays caused by courier partners or events beyond our control."] },
        { h: "Governing law", p: [`These terms are governed by the laws of India. Any dispute is subject to the courts at ${POLICY.jurisdiction}.`] },
      ]}
    />
  );
}
