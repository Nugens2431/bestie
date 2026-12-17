import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const parsed = z.object({ email: z.email().max(120) }).safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "Enter a valid email" }, { status: 400 });
  const email = parsed.data.email.toLowerCase();
  await prisma.subscriber.upsert({ where: { email }, create: { email }, update: {} });
  return NextResponse.json({ ok: true });
}
