import "server-only";
import { prisma } from "./prisma";
import { sendOrderEmails } from "./email";
import { notifyOrderWhatsApp } from "./whatsapp";

/** Decrement stock once and fire notifications. Idempotent per order. */
export async function finaliseOrder(orderId: string, opts: { paymentId?: string }) {
  const order = await prisma.$transaction(async (tx) => {
    const current = await tx.order.findUnique({ where: { id: orderId }, include: { items: true } });
    if (!current) return null;
    // Already finalised, or cancelled after a failed payment
    if (current.status !== "PENDING" || current.paymentStatus === "PAID") return null;

    for (const item of current.items) {
      if (item.productId) {
        await tx.product.updateMany({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } },
        });
      }
    }
    await tx.product.updateMany({ where: { stock: { lt: 0 } }, data: { stock: 0 } });
    return tx.order.update({
      where: { id: orderId },
      data: {
        status: "CONFIRMED",
        paymentStatus: "PAID",
        razorpayPaymentId: opts.paymentId ?? current.razorpayPaymentId,
      },
      include: { items: true },
    });
  });

  if (order) {
    await Promise.allSettled([sendOrderEmails(order), notifyOrderWhatsApp(order)]);
  }
  return order;
}
