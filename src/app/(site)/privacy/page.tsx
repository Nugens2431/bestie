import type { Metadata } from "next";
import PolicyPage from "@/components/site/PolicyPage";
import { BRAND } from "@/lib/constants";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function Page() {
  return (
    <PolicyPage
      path="/privacy"
      title="Privacy Policy"
      intro={`This policy explains how ${BRAND.legalName} collects and uses your information when you use this website.`}
      sections={[
        { h: "What we collect", p: [
          "Order details: name, mobile number, email, delivery address and the items you buy.",
          "Account details, if you create one: name, email, optional phone and an encrypted password. Saved addresses are stored only to speed up checkout.",
          "Messages you send through our contact form and emails you give us for the newsletter.",
          "Basic usage data (pages visited, device type) through cookies and analytics. Your wishlist, bag and recently viewed items are stored in your own browser.",
        ] },
        { h: "Payments", p: ["Payments are processed securely by Razorpay. We never see or store your card number, UPI PIN or banking passwords. We keep only the payment reference to confirm your order."] },
        { h: "How we use it", p: ["To process and deliver orders, send order and shipping updates by email and WhatsApp, handle exchanges and refunds, answer your questions and, only if you subscribe, send offers. You can unsubscribe at any time."] },
        { h: "Sharing", p: ["We share only what is needed with our courier partners (for delivery), Razorpay (for payments) and our email / WhatsApp providers (for order updates). We do not sell or rent your personal data."] },
        { h: "Security & retention", p: ["Data is stored on secured servers with restricted access. We keep order records as long as tax and accounting laws require, and delete other data when it is no longer needed or when you ask us to."] },
        { h: "Your choices", p: [`You can ask us to view, correct or delete your personal data by emailing ${BRAND.email}.`] },
      ]}
    />
  );
}
