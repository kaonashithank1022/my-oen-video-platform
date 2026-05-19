import { Lesson, Section } from "@/lib/db/schema";
import Link from "next/link";

interface SectionWithLessons extends Section {
  lessons: Lesson[];
}

interface LessonListProps {
  courseId: string;
  sections: SectionWithLessons[];
  completedLessonIds: string[];
  currentLessonId?: string;
}

export function LessonList({
  courseId,
  sections,
  completedLessonIds,
  currentLessonId,
}: LessonListProps) {
  const completedSet = new Set(completedLessonIds);

  return (
    <div className="space-y-4">
      {sections.map((sec) => (
        <div key={sec.id}>
          <h3 className="font-semibold text-gray-700 text-sm uppercase tracking-wide mb-2">
            {sec.title}
          </h3>
          <ul className="space-y-1">
            {sec.lessons.map((lesson) => {
              const completed = completedSet.has(lesson.id);
              const isCurrent = lesson.id === currentLessonId;

              return (
                <li key={lesson.id}>
                  <Link
                    href={`/courses/${courseId}/lessons/${lesson.id}`}
                    className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                      isCurrent
                        ? "bg-blue-50 text-blue-700 font-medium"
                        : "hover:bg-gray-50 text-gray-700"
                    }`}
                  >
                    <span
                      className={`flex-shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                        completed
                          ? "bg-green-500 border-green-500"
                          : "border-gray-300"
                      }`}
                    >
                      {completed && (
                        <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                          <path
                            fillRule="evenodd"
                            d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                            clipRule="evenodd"
                          />
                        </svg>
                      )}
                    </span>
                    <span className="line-clamp-1">{lesson.title}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}
