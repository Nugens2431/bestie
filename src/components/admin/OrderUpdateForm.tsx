"use client";
import { useActionState } from "react";
import { updateOrder, type ActionState } from "@/app/admin/actions";
import { ORDER_STATUSES } from "@/lib/constants";

type O = { id: string; status: string; paymentStatus: string; trackingNumber: string | null; courier: string | null; adminNotes: string | null };

export default function OrderUpdateForm({ o }: { o: O }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(updateOrder, undefined);
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="id" value={o.id} />
      <div><label className="label" htmlFor="status">Order status</label>
        <select id="status" name="status" defaultValue={o.status} className="input !py-2.5">{ORDER_STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
      </div>
      <div><label className="label" htmlFor="paymentStatus">Payment status</label>
        <select id="paymentStatus" name="paymentStatus" defaultValue={o.paymentStatus} className="input !py-2.5">{["PENDING", "PAID", "FAILED", "REFUNDED"].map((s) => <option key={s}>{s}</option>)}</select>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div><label className="label" htmlFor="courier">Courier</label><input id="courier" name="courier" defaultValue={o.courier ?? ""} className="input !py-2.5" placeholder="DTDC, ST…" /></div>
        <div><label className="label" htmlFor="trackingNumber">Tracking no.</label><input id="trackingNumber" name="trackingNumber" defaultValue={o.trackingNumber ?? ""} className="input !py-2.5" /></div>
      </div>
      <div><label className="label" htmlFor="adminNotes">Internal notes</label><textarea id="adminNotes" name="adminNotes" rows={3} defaultValue={o.adminNotes ?? ""} className="input" /></div>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="notify" defaultChecked className="accent-ruby-600" /> Email customer when shipped / delivered / cancelled</label>
      {state?.error && <p className="text-sm text-ruby-600">{state.error}</p>}
      {state?.ok && <p className="text-sm text-emerald-700">Saved ✓</p>}
      <button disabled={pending} className="btn-primary w-full !py-2.5">{pending ? "Saving…" : "Update order"}</button>
    </form>
  );
}
