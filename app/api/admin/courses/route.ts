import { requireAdmin } from "@/lib/admin-guard";
import { db } from "@/lib/db";
import { course } from "@/lib/db/schema";
import { generateId } from "@/lib/utils";
import { NextRequest, NextResponse } from "next/server";

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  const courses = await db.select().from(course).orderBy(course.createdAt);
  return NextResponse.json(courses);
}

export async function POST(request: NextRequest) {
  const { error } = await requireAdmin();
  if (error) return error;

  const body = await request.json();
  const { title, description, thumbnail, price } = body;

  if (!title) {
    return NextResponse.json({ error: "title is required" }, { status: 400 });
  }

  const newCourse = await db
    .insert(course)
    .values({ id: generateId(), title, description, thumbnail, price: price ?? null })
    .returning();

  return NextResponse.json(newCourse[0], { status: 201 });
}
