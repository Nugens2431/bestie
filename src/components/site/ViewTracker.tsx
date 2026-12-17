"use client";
import { useEffect } from "react";
import { trackView } from "@/lib/behavior";
export default function ViewTracker({ id }: { id: string }) {
  useEffect(() => trackView(id), [id]);
  return null;
}
