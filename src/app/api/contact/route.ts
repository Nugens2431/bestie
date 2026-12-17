import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.email().max(120).optional().or(z.literal("")),
  phone: z.string().trim().max(15).optional().or(z.literal("")),
  message: z.string().trim().min(5).max(2000),
  website: z.string().max(0).optional(), // honeypot
});

export async function POST(req: Request) {
  const parsed = schema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "Please fill in your name and message" }, { status: 400 });
  const { website: _hp, ...d } = parsed.data;
  void _hp;
  await prisma.contactMessage.create({ data: { name: d.name, email: d.email || null, phone: d.phone || null, message: d.message } });
  return NextResponse.json({ ok: true });
}
