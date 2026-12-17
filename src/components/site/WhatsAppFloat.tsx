import { BRAND } from "@/lib/constants";
import { waLink } from "@/lib/format";
import { WhatsAppIcon } from "@/components/ui/Icons";

export default function WhatsAppFloat() {
  return (
    <a
      href={waLink(BRAND.whatsapp, "Hi Bestie! I'd like to know more about your collection.")}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Bestie on WhatsApp"
      className="fixed bottom-5 right-5 z-30 grid size-14 place-items-center rounded-full bg-[#25D366] text-white shadow-lg shadow-black/20 transition hover:scale-105"
    >
      <WhatsAppIcon className="size-7" />
    </a>
  );
}
