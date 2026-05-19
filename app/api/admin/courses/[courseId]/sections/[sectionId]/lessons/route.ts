import { requireAdmin } from "@/lib/admin-guard";
import { db } from "@/lib/db";
import { lesson } from "@/lib/db/schema";
import { generateId } from "@/lib/utils";
import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ sectionId: string }> }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { sectionId } = await params;
  const lessons = await db
    .select()
    .from(lesson)
    .where(eq(lesson.sectionId, sectionId))
    .orderBy(lesson.order);

  return NextResponse.json(lessons);
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ sectionId: string }> }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { sectionId } = await params;
  const body = await request.json();
  const { title, youtubeVideoId, duration, order } = body;

  if (!title || !youtubeVideoId) {
    return NextResponse.json({ error: "title and youtubeVideoId are required" }, { status: 400 });
  }

  const newLesson = await db
    .insert(lesson)
    .values({ id: generateId(), sectionId, title, youtubeVideoId, duration, order: order ?? 0 })
    .returning();

  return NextResponse.json(newLesson[0], { status: 201 });
}
