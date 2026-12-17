import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin";
import { uploadImage } from "@/lib/storage";

const ALLOWED = ["image/jpeg", "image/png", "image/webp", "image/avif"];

export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const form = await req.formData();
  const files = form.getAll("files").filter((f): f is File => f instanceof File);
  if (!files.length) return NextResponse.json({ error: "No files" }, { status: 400 });
  try {
    const urls: string[] = [];
    for (const f of files.slice(0, 10)) {
      if (!ALLOWED.includes(f.type)) return NextResponse.json({ error: `${f.name}: only JPG, PNG, WEBP, AVIF` }, { status: 400 });
      if (f.size > 8 * 1024 * 1024) return NextResponse.json({ error: `${f.name}: max 8 MB` }, { status: 400 });
      urls.push(await uploadImage(f));
    }
    return NextResponse.json({ urls });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
