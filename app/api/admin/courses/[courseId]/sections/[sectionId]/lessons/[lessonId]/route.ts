import { requireAdmin } from "@/lib/admin-guard";
import { db } from "@/lib/db";
import { lesson } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ lessonId: string }> }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { lessonId } = await params;
  await db.delete(lesson).where(eq(lesson.id, lessonId));

  return NextResponse.json({ deleted: true });
}
