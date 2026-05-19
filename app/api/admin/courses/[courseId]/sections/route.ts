import { requireAdmin } from "@/lib/admin-guard";
import { db } from "@/lib/db";
import { section } from "@/lib/db/schema";
import { generateId } from "@/lib/utils";
import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ courseId: string }> }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { courseId } = await params;
  const sections = await db
    .select()
    .from(section)
    .where(eq(section.courseId, courseId))
    .orderBy(section.order);

  return NextResponse.json(sections);
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ courseId: string }> }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { courseId } = await params;
  const body = await request.json();
  const { title, order } = body;

  if (!title) {
    return NextResponse.json({ error: "title is required" }, { status: 400 });
  }

  const newSection = await db
    .insert(section)
    .values({ id: generateId(), courseId, title, order: order ?? 0 })
    .returning();

  return NextResponse.json(newSection[0], { status: 201 });
}
