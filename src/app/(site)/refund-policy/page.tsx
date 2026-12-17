import type { Metadata } from "next";
import PolicyPage from "@/components/site/PolicyPage";
import { BRAND, POLICY } from "@/lib/constants";

export const metadata: Metadata = { title: "Cancellation & Refund Policy" };

export default function Page() {
  return (
    <PolicyPage
      path="/refund-policy"
      title="Cancellation & Refund Policy"
      intro="All orders on this website are paid online through Razorpay. Cash on Delivery is not available. This policy explains when you can cancel and how refunds work."
      sections={[
        { h: "Cancelling an order", p: [
          `You can cancel an order before it is dispatched by WhatsApp (${BRAND.phone}) or email (${BRAND.email}) with your order number. We refund the full amount, including shipping.`,
          "Orders cannot be cancelled after dispatch. You can still request a size exchange or report a problem under our Returns & Exchange Policy.",
        ] },
        { h: "Cancellation by Bestie", p: ["We may cancel an order if an item goes out of stock, the price was listed wrongly, or the payment cannot be verified. You will receive a full refund in every such case."] },
        { h: "Refund timeline", p: [
          `Refunds are started within 1 working day of approval and reach your original payment method (UPI, card, net banking or wallet) within ${POLICY.refundDays}, depending on your bank.`,
          "We do not offer cash refunds.",
        ] },
        { h: "What is refunded", p: [
          "Cancelled before dispatch, or damaged / defective / wrong item: full amount including shipping.",
          "Size exchange where the size is out of stock: product value. The original shipping charge is not refunded.",
          "Parcel returned undelivered (refused or unreachable): product value minus forward and return shipping.",
        ] },
        { h: "Failed or duplicate payments", p: ["If money was debited but your order was not confirmed, Razorpay or your bank usually reverses it automatically within 5–7 working days. If it does not, contact us with the transaction reference and we will sort it out."] },
      ]}
    />
  );
}
