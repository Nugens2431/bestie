import type { Metadata } from "next";
import PolicyPage from "@/components/site/PolicyPage";
import { BRAND, POLICY, SHIPPING } from "@/lib/constants";

export const metadata: Metadata = { title: "Shipping & Delivery Policy" };
const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

export default function Page() {
  return (
    <PolicyPage
      path="/shipping-policy"
      title="Shipping & Delivery Policy"
      intro={`${BRAND.legalName} ships across India from Coimbatore, Tamil Nadu. All orders are prepaid online — we do not offer Cash on Delivery.`}
      sections={[
        { h: "Shipping charges", p: [
          `Tamil Nadu: ${SHIPPING.homeState ? inr(SHIPPING.homeState) : "free"}.`,
          `Rest of India: ${inr(SHIPPING.otherStates)} per order.`,
          `Orders above ${inr(SHIPPING.freeAbove)} (after discounts) ship free everywhere in India. The exact charge is shown at checkout before you pay.`,
        ] },
        { h: "Dispatch time", p: [`Orders are packed and dispatched within ${POLICY.dispatchDays} after payment is confirmed. Orders placed on Sundays or public holidays are processed the next working day.`] },
        { h: "Delivery time", p: [
          `Tamil Nadu: ${POLICY.deliveryHomeState} after dispatch. Rest of India: ${POLICY.deliveryOther} after dispatch.`,
          "Remote pin codes may take a little longer. Delivery timelines are estimates from our courier partners and are not guaranteed.",
        ] },
        { h: "Tracking", p: ["Once your order ships, we send the courier name and tracking number by email and WhatsApp. You can also see it under My Account → My orders."] },
        { h: "Address & delivery attempts", p: [
          "Please check your address, pin code and phone number before paying. We are not responsible for delays caused by an incorrect address.",
          "If a parcel is returned to us because the customer was unavailable or refused delivery, we can reship it after the customer pays the shipping charge again. If you would prefer not to reship, we refund the product value minus shipping charges.",
        ] },
        { h: "Damaged parcels", p: [`If the outer package looks tampered with or damaged, please do not accept it, or record an unboxing video and report it within ${POLICY.damageHours} hours — see our Returns & Exchange policy.`] },
        { h: "International orders", p: ["We currently ship only within India."] },
      ]}
    />
  );
}
