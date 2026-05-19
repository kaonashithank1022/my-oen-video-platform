import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { course, enrollment } from "@/lib/db/schema";
import { generateId } from "@/lib/utils";
import { and, eq } from "drizzle-orm";
import { headers } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ courseId: string }> }
) {
  const { courseId } = await params;
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const courseData = await db.query.course.findFirst({
    where: eq(course.id, courseId),
  });

  if (courseData?.price && courseData.price > 0) {
    return NextResponse.json(
      { error: "This course requires payment. Use the checkout API." },
      { status: 400 }
    );
  }

  const existing = await db.query.enrollment.findFirst({
    where: and(
      eq(enrollment.userId, session.user.id),
      eq(enrollment.courseId, courseId)
    ),
  });

  if (existing) {
    return NextResponse.json({ enrolled: true });
  }

  await db.insert(enrollment).values({
    id: generateId(),
    userId: session.user.id,
    courseId,
  });

  return NextResponse.json({ enrolled: true }, { status: 201 });
}
