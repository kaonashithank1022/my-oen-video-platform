import { CourseCard } from "@/components/course-card";
import { db } from "@/lib/db";
import { course } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

export default async function CoursesPage() {
  const courses = await db
    .select()
    .from(course)
    .where(eq(course.published, true))
    .orderBy(course.createdAt);

  return (
    <main className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">コース一覧</h1>

      {courses.length === 0 ? (
        <p className="text-gray-500">現在公開中のコースはありません。</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      )}
    </main>
  );
}
