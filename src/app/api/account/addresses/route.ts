import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { INDIAN_STATES } from "@/lib/constants";

const schema = z.object({
  label: z.string().trim().max(30).optional().or(z.literal("")),
  fullName: z.string().trim().min(2).max(80),
  phone: z.string().trim().regex(/^[6-9]\d{9}$/),
  line1: z.string().trim().min(3).max(200),
  line2: z.string().trim().max(200).optional().or(z.literal("")),
  city: z.string().trim().min(2).max(80),
  state: z.enum(INDIAN_STATES),
  pincode: z.string().trim().regex(/^\d{6}$/),
  isDefault: z.boolean().optional(),
});

async function uid() {
  const s = await auth();
  return s?.user?.id ?? null;
}

export async function GET() {
  const userId = await uid();
  if (!userId) return NextResponse.json({ addresses: [] });
  const addresses = await prisma.address.findMany({ where: { userId }, orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }] });
  return NextResponse.json({ addresses });
}

export async function POST(req: Request) {
  const userId = await uid();
  if (!userId) return NextResponse.json({ error: "Please log in" }, { status: 401 });
  const parsed = schema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "Please check the address details" }, { status: 400 });
  const { isDefault, ...data } = parsed.data;
  const count = await prisma.address.count({ where: { userId } });
  if (count >= 10) return NextResponse.json({ error: "Address book is full" }, { status: 400 });
  const makeDefault = isDefault || count === 0;
  const address = await prisma.$transaction(async (tx) => {
    if (makeDefault) await tx.address.updateMany({ where: { userId }, data: { isDefault: false } });
    return tx.address.create({ data: { ...data, label: data.label || null, line2: data.line2 || null, userId, isDefault: makeDefault } });
  });
  return NextResponse.json({ address });
}

export async function PATCH(req: Request) {
  const userId = await uid();
  if (!userId) return NextResponse.json({ error: "Please log in" }, { status: 401 });
  const { id } = (await req.json().catch(() => ({}))) as { id?: string };
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  await prisma.$transaction([
    prisma.address.updateMany({ where: { userId }, data: { isDefault: false } }),
    prisma.address.updateMany({ where: { id, userId }, data: { isDefault: true } }),
  ]);
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request) {
  const userId = await uid();
  if (!userId) return NextResponse.json({ error: "Please log in" }, { status: 401 });
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  await prisma.address.deleteMany({ where: { id, userId } });
  return NextResponse.json({ ok: true });
}
