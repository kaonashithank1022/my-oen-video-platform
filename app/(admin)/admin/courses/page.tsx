import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { course } from "@/lib/db/schema";
import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";

export default async function AdminCoursesPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  const user = session?.user as ({ role?: string } & NonNullable<typeof session>["user"]) | undefined;
  if (!session || user?.role !== "admin") redirect("/courses");

  const courses = await db.select().from(course).orderBy(course.createdAt);

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside className="w-48 bg-white border-r border-gray-200 flex-shrink-0 flex flex-col py-6 px-4 gap-1">
        <span className="text-sm text-gray-900 bg-gray-100 rounded-lg px-3 py-2 font-medium">
          コース管理
        </span>
        <Link
          href="/courses"
          className="text-sm text-gray-500 hover:bg-gray-100 rounded-lg px-3 py-2"
        >
          サイトに戻る
        </Link>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col">
        <header className="bg-white border-b border-gray-200 h-12 flex items-center justify-end px-6">
          <Link
            href="/admin/courses/new"
            className="bg-gray-900 text-white text-sm px-4 py-1.5 rounded-lg hover:bg-gray-700"
          >
            + 新規コース作成
          </Link>
        </header>

        <main className="max-w-3xl mx-auto w-full px-6 py-8">
          <h1 className="text-lg font-semibold text-gray-900 mb-6">コース一覧</h1>

          {courses.length === 0 ? (
            <div className="bg-white rounded-xl shadow-sm p-8 text-center text-gray-500 text-sm">
              コースがまだありません。「+ 新規コース作成」から始めてください。
            </div>
          ) : (
            <div className="bg-white rounded-xl shadow-sm divide-y divide-gray-100">
              {courses.map((c) => (
                <div key={c.id} className="flex items-center justify-between px-5 py-4">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{c.title}</p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {c.published ? "公開中" : "下書き"}
                      {c.slug && ` · /${c.slug}`}
                    </p>
                  </div>
                  <Link
                    href={`/admin/courses/${c.id}`}
                    className="text-sm text-blue-600 hover:underline"
                  >
                    編集
                  </Link>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
