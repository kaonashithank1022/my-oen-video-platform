"use client";

import { LessonList } from "@/components/lesson-list";
import { ProgressBar } from "@/components/progress-bar";
import { Lesson, Section } from "@/lib/db/schema";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

interface SectionWithLessons extends Section {
  lessons: Lesson[];
}

interface CourseDetail {
  id: string;
  title: string;
  description: string | null;
  thumbnail: string | null;
  price: number | null;
  sections: SectionWithLessons[];
  enrolled: boolean;
  completedLessonIds: string[];
}

export default function CourseDetailPage({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  const router = useRouter();
  const [courseId, setCourseId] = useState<string>("");
  const [course, setCourse] = useState<CourseDetail | null>(null);
  const [enrolling, setEnrolling] = useState(false);
  const [paymentMessage, setPaymentMessage] = useState("");

  useEffect(() => {
    params.then(({ courseId }) => {
      setCourseId(courseId);
      fetch(`/api/courses/${courseId}`)
        .then((r) => r.json())
        .then(setCourse);

      const searchParams = new URLSearchParams(window.location.search);
      if (searchParams.get("payment") === "success") {
        setPaymentMessage("お支払いが完了しました。受講登録が完了しています。");
      }
    });
  }, [params]);

  if (!course) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-10 text-gray-500">読み込み中...</div>
    );
  }

  const allLessons = course.sections.flatMap((s) => s.lessons);
  const totalCount = allLessons.length;
  const completedCount = allLessons.filter((l) =>
    course.completedLessonIds.includes(l.id)
  ).length;
  const firstLesson = allLessons[0];

  const isPaid = course && course.price && course.price > 0;

  async function handleEnroll() {
    setEnrolling(true);

    if (isPaid) {
      const res = await fetch(`/api/courses/${courseId}/checkout`, { method: "POST" });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
        return;
      }
      setEnrolling(false);
      return;
    }

    await fetch(`/api/courses/${courseId}/enroll`, { method: "POST" });
    router.refresh();
    const updated = await fetch(`/api/courses/${courseId}`).then((r) => r.json());
    setCourse(updated);
    setEnrolling(false);
  }

  return (
    <main className="max-w-5xl mx-auto px-4 py-10">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{course.title}</h1>
            {course.description && (
              <p className="mt-3 text-gray-600">{course.description}</p>
            )}
            {isPaid && (
              <p className="mt-2 text-xl font-semibold text-gray-900">
                ¥{course.price!.toLocaleString()}
              </p>
            )}
            {!isPaid && (
              <p className="mt-2 text-sm font-medium text-green-600">無料</p>
            )}
          </div>

          {paymentMessage && (
            <p className="text-sm text-green-700 bg-green-50 border border-green-200 rounded-lg px-4 py-3">
              {paymentMessage}
            </p>
          )}

          {course.enrolled && (
            <ProgressBar completedCount={completedCount} totalCount={totalCount} />
          )}

          {!course.enrolled && (
            <button
              onClick={handleEnroll}
              disabled={enrolling}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50"
            >
              {enrolling
                ? isPaid ? "Stripe へリダイレクト中..." : "登録中..."
                : isPaid
                ? `¥${course.price!.toLocaleString()} で購入する`
                : "このコースを受講する"}
            </button>
          )}

          {course.enrolled && firstLesson && (
            <a
              href={`/courses/${courseId}/lessons/${firstLesson.id}`}
              className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700"
            >
              学習を始める
            </a>
          )}
        </div>

        <div className="bg-white rounded-xl shadow-sm p-4">
          <h2 className="font-semibold text-gray-900 mb-3">カリキュラム</h2>
          <LessonList
            courseId={courseId}
            sections={course.sections}
            completedLessonIds={course.completedLessonIds}
          />
        </div>
      </div>
    </main>
  );
}
