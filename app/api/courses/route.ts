import { db } from "@/lib/db";
import { course } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

export async function GET() {
  const courses = await db
    .select()
    .from(course)
    .where(eq(course.published, true))
    .orderBy(course.createdAt);

  return NextResponse.json(courses);
}
