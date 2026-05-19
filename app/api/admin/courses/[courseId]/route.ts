import { requireAdmin } from "@/lib/admin-guard";
import { db } from "@/lib/db";
import { course } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ courseId: string }> }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { courseId } = await params;
  const data = await db.query.course.findFirst({
    where: eq(course.id, courseId),
  });

  if (!data) {
    return NextResponse.json({ error: "Course not found" }, { status: 404 });
  }

  return NextResponse.json(data);
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ courseId: string }> }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { courseId } = await params;
  const body = await request.json();

  const updated = await db
    .update(course)
    .set({
      title: body.title,
      slug: body.slug ?? null,
      description: body.description,
      thumbnail: body.thumbnail,
      published: body.published,
      price: body.price ?? null,
      updatedAt: new Date(),
    })
    .where(eq(course.id, courseId))
    .returning();

  if (!updated.length) {
    return NextResponse.json({ error: "Course not found" }, { status: 404 });
  }

  return NextResponse.json(updated[0]);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ courseId: string }> }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { courseId } = await params;

  await db.delete(course).where(eq(course.id, courseId));
  return NextResponse.json({ deleted: true });
}
