import type { Metadata } from "next";
import PolicyPage from "@/components/site/PolicyPage";
import { BRAND, POLICY } from "@/lib/constants";

export const metadata: Metadata = { title: "Returns & Exchange Policy" };

export default function Page() {
  return (
    <PolicyPage
      path="/returns"
      title="Returns & Exchange Policy"
      intro="We want you to love every Bestie piece. We offer size exchanges and fix any mistake on our side quickly. Since all orders are prepaid, approved refunds go back to your original payment method."
      sections={[
        { h: "Size exchange", p: [
          `Request a size exchange within ${POLICY.exchangeDays} days of delivery by WhatsApp (${BRAND.phone}) with your order number.`,
          "The item must be unused, unwashed and unaltered, with original tags and packaging.",
          "Exchanges depend on stock. If your size is not available, you can pick another style of equal value or get a refund to your original payment method.",
          POLICY.returnShippingNote,
        ] },
        { h: "Damaged, defective or wrong item", p: [
          `Report it within ${POLICY.damageHours} hours of delivery with a full, uncut unboxing video and photos.`,
          "Once verified, we arrange a free reverse pickup and send a replacement, or a full refund if a replacement is not possible.",
        ] },
        { h: "Not eligible for return or exchange", p: [
          "Items bought on sale or clearance, customised or altered pieces, and accessories such as jewellery or innerwear.",
          "Minor colour differences caused by screen settings or studio lighting, and small irregularities that are natural to hand block prints and handwork, are not defects.",
        ] },
        { h: "How it works", p: [
          "1. WhatsApp or email us with your order number, the item and the reason.",
          "2. We confirm eligibility within 1 working day and share pickup or shipping instructions.",
          "3. After we receive and check the item (1–2 working days), we ship the exchange or start your refund.",
        ] },
        { h: "Refunds", p: [`Approved refunds are made to the original payment method within ${POLICY.refundDays} of approval. See our Cancellation & Refund Policy for full details.`] },
      ]}
    />
  );
}
