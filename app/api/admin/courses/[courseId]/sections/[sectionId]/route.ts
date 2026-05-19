import { requireAdmin } from "@/lib/admin-guard";
import { db } from "@/lib/db";
import { lesson, section } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ sectionId: string }> }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { sectionId } = await params;
  await db.delete(lesson).where(eq(lesson.sectionId, sectionId));
  await db.delete(section).where(eq(section.id, sectionId));

  return NextResponse.json({ deleted: true });
}
