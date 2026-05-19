import { db } from "@/lib/db";
import { course, enrollment, lesson, lessonProgress, section } from "@/lib/db/schema";
import { auth } from "@/lib/auth";
import { and, eq } from "drizzle-orm";
import { headers } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ courseId: string }> }
) {
  const { courseId } = await params;

  const courseData = await db.query.course.findFirst({
    where: eq(course.id, courseId),
  });

  if (!courseData) {
    return NextResponse.json({ error: "Course not found" }, { status: 404 });
  }

  const sections = await db.query.section.findMany({
    where: eq(section.courseId, courseId),
    orderBy: section.order,
    with: {
      lessons: {
        orderBy: lesson.order,
      },
    },
  });

  // Check enrollment and progress if logged in
  const session = await auth.api.getSession({ headers: await headers() });
  let enrolled = false;
  let completedLessonIds: string[] = [];

  if (session?.user) {
    const enroll = await db.query.enrollment.findFirst({
      where: and(
        eq(enrollment.userId, session.user.id),
        eq(enrollment.courseId, courseId)
      ),
    });
    enrolled = !!enroll;

    if (enrolled) {
      const progress = await db
        .select({ lessonId: lessonProgress.lessonId })
        .from(lessonProgress)
        .where(eq(lessonProgress.userId, session.user.id));
      completedLessonIds = progress.map((p) => p.lessonId);
    }
  }

  return NextResponse.json({
    ...courseData,
    sections,
    enrolled,
    completedLessonIds,
  });
}
