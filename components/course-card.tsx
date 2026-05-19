import { Course } from "@/lib/db/schema";
import Image from "next/image";
import Link from "next/link";

interface CourseCardProps {
  course: Course;
}

export function CourseCard({ course }: CourseCardProps) {
  return (
    <Link href={`/courses/${course.id}`} className="block group">
      <div className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow overflow-hidden">
        {course.thumbnail ? (
          <div className="relative aspect-video">
            <Image
              src={course.thumbnail}
              alt={course.title}
              fill
              className="object-cover"
            />
          </div>
        ) : (
          <div className="aspect-video bg-gray-100 flex items-center justify-center">
            <span className="text-gray-400 text-sm">サムネイルなし</span>
          </div>
        )}
        <div className="p-4">
          <h2 className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors line-clamp-2">
            {course.title}
          </h2>
          {course.description && (
            <p className="mt-1 text-sm text-gray-500 line-clamp-2">
              {course.description}
            </p>
          )}
        </div>
      </div>
    </Link>
  );
}
