"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function NewCoursePage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await fetch("/api/admin/courses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title }),
    });

    if (!res.ok) {
      const data = await res.json();
      setError(data.error ?? "作成に失敗しました");
      setLoading(false);
      return;
    }

    const course = await res.json();
    router.push(`/admin/courses/${course.id}`);
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside className="w-48 bg-white border-r border-gray-200 flex-shrink-0 flex flex-col py-6 px-4 gap-1">
        <Link
          href="/admin/courses"
          className="text-sm text-gray-700 hover:bg-gray-100 rounded-lg px-3 py-2 font-medium"
        >
          コース管理
        </Link>
        <Link
          href="/courses"
          className="text-sm text-gray-500 hover:bg-gray-100 rounded-lg px-3 py-2"
        >
          サイトに戻る
        </Link>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col">
        <header className="bg-white border-b border-gray-200 h-12 flex items-center px-6">
          <h1 className="text-sm font-semibold text-gray-700">新規コース作成</h1>
        </header>

        <main className="max-w-xl mx-auto w-full px-6 py-8">
          <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm p-6 space-y-5">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                コースタイトル <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                autoFocus
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="例: React入門コース"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <p className="text-xs text-gray-400 mt-1">タイトルは後から変更できます</p>
            </div>

            {error && <p className="text-sm text-red-600">{error}</p>}

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={loading}
                className="bg-gray-900 text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-gray-700 disabled:opacity-50"
              >
                {loading ? "作成中..." : "作成して編集へ"}
              </button>
              <button
                type="button"
                onClick={() => router.back()}
                className="text-gray-500 px-4 py-2 rounded-lg text-sm hover:bg-gray-100"
              >
                キャンセル
              </button>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
}
