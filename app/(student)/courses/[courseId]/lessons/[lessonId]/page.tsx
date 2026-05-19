import { VideoPlayer } from "@/components/video-player";
import { LessonList } from "@/components/lesson-list";
import { ProgressBar } from "@/components/progress-bar";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { course, enrollment, lesson, lessonProgress, section } from "@/lib/db/schema";
import { and, eq } from "drizzle-orm";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";

interface SectionWithLessons {
  id: string;
  courseId: string;
  title: string;
  order: number;
  createdAt: Date;
  lessons: typeof lesson.$inferSelect[];
}

export default async function LessonPage({
  params,
}: {
  params: Promise<{ courseId: string; lessonId: string }>;
}) {
  const { courseId, lessonId } = await params;

  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) redirect("/login");

  const courseData = await db.query.course.findFirst({
    where: eq(course.id, courseId),
  });
  if (!courseData) notFound();

  const enroll = await db.query.enrollment.findFirst({
    where: and(
      eq(enrollment.userId, session.user.id),
      eq(enrollment.courseId, courseId)
    ),
  });
  if (!enroll) redirect(`/courses/${courseId}`);

  const lessonData = await db.query.lesson.findFirst({
    where: eq(lesson.id, lessonId),
  });
  if (!lessonData) notFound();

  const sections: SectionWithLessons[] = await db.query.section.findMany({
    where: eq(section.courseId, courseId),
    orderBy: section.order,
    with: { lessons: { orderBy: lesson.order } },
  });

  const progress = await db
    .select({ lessonId: lessonProgress.lessonId })
    .from(lessonProgress)
    .where(eq(lessonProgress.userId, session.user.id));

  const completedLessonIds = progress.map((p) => p.lessonId);
  const isCompleted = completedLessonIds.includes(lessonId);

  const allLessons = sections.flatMap((s) => s.lessons);
  const totalCount = allLessons.length;
  const completedCount = allLessons.filter((l) => completedLessonIds.includes(l.id)).length;

  const currentIndex = allLessons.findIndex((l) => l.id === lessonId);
  const nextLesson = allLessons[currentIndex + 1];
  const nextLessonHref = nextLesson
    ? `/courses/${courseId}/lessons/${nextLesson.id}`
    : undefined;

  return (
    <main className="max-w-6xl mx-auto px-4 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div>
            <p className="text-sm text-gray-500 mb-1">{courseData.title}</p>
            <h1 className="text-2xl font-bold text-gray-900">{lessonData.title}</h1>
          </div>

          <VideoPlayer
            lessonId={lessonId}
            youtubeVideoId={lessonData.youtubeVideoId}
            isCompleted={isCompleted}
            nextLessonHref={nextLessonHref}
          />

          <ProgressBar completedCount={completedCount} totalCount={totalCount} />
        </div>

        <div className="bg-white rounded-xl shadow-sm p-4 h-fit">
          <h2 className="font-semibold text-gray-900 mb-3">カリキュラム</h2>
          <LessonList
            courseId={courseId}
            sections={sections}
            completedLessonIds={completedLessonIds}
            currentLessonId={lessonId}
          />
        </div>
      </div>
    </main>
  );
}
