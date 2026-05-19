"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

interface Lesson {
  id: string;
  title: string;
  youtubeVideoId: string;
  order: number;
}

interface Section {
  id: string;
  title: string;
  order: number;
  lessons: Lesson[];
}

interface CourseData {
  id: string;
  title: string;
  slug: string | null;
  description: string | null;
  thumbnail: string | null;
  published: boolean;
  price: number | null;
}

export default function EditCoursePage({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  const router = useRouter();
  const [courseId, setCourseId] = useState("");
  const [course, setCourse] = useState<CourseData | null>(null);
  const [saved, setSaved] = useState<CourseData | null>(null);
  const [sections, setSections] = useState<Section[]>([]);
  const [saving, setSaving] = useState(false);

  // Section form
  const [addingSection, setAddingSection] = useState(false);
  const [newSectionTitle, setNewSectionTitle] = useState("");

  // Lesson form per section
  const [addingLesson, setAddingLesson] = useState<string | null>(null);
  const [newLesson, setNewLesson] = useState({ title: "", youtubeVideoId: "" });

  const isDirty = course && saved && JSON.stringify(course) !== JSON.stringify(saved);
  const [uploading, setUploading] = useState(false);

  async function handleThumbnailUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !course) return;
    setUploading(true);
    const form = new FormData();
    form.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: form });
    const json = await res.json();
    if (json.url) {
      setCourse({ ...course, thumbnail: json.url });
    } else {
      alert(json.error ?? "アップロードに失敗しました");
    }
    setUploading(false);
    e.target.value = "";
  }

  useEffect(() => {
    params.then(({ courseId }) => {
      setCourseId(courseId);
      fetch(`/api/admin/courses/${courseId}`)
        .then((r) => r.json())
        .then((data) => {
          setCourse(data);
          setSaved(data);
        });
      loadSections(courseId);
    });
  }, [params]);

  async function loadSections(cId: string) {
    const res = await fetch(`/api/admin/courses/${cId}/sections`);
    const secs: Section[] = await res.json();
    const withLessons = await Promise.all(
      secs.map(async (sec) => {
        const lr = await fetch(`/api/admin/courses/${cId}/sections/${sec.id}/lessons`);
        const lessons: Lesson[] = await lr.json();
        return { ...sec, lessons };
      })
    );
    setSections(withLessons);
  }

  async function handleSave() {
    if (!course) return;
    setSaving(true);
    await fetch(`/api/admin/courses/${courseId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(course),
    });
    setSaved({ ...course });
    setSaving(false);
  }

  async function handleDeleteCourse() {
    if (!confirm("このコースを削除しますか？セクション・レッスンもすべて削除されます。")) return;
    await fetch(`/api/admin/courses/${courseId}`, { method: "DELETE" });
    router.push("/admin/courses");
  }

  async function handleAddSection(e: React.FormEvent) {
    e.preventDefault();
    if (!newSectionTitle.trim()) return;
    await fetch(`/api/admin/courses/${courseId}/sections`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: newSectionTitle, order: sections.length }),
    });
    setNewSectionTitle("");
    setAddingSection(false);
    loadSections(courseId);
  }

  async function handleDeleteSection(sectionId: string) {
    if (!confirm("このセクションを削除しますか？レッスンもすべて削除されます。")) return;
    await fetch(`/api/admin/courses/${courseId}/sections/${sectionId}`, { method: "DELETE" });
    loadSections(courseId);
  }

  async function handleAddLesson(sectionId: string, e: React.FormEvent) {
    e.preventDefault();
    if (!newLesson.title || !newLesson.youtubeVideoId) return;
    const sec = sections.find((s) => s.id === sectionId);
    await fetch(`/api/admin/courses/${courseId}/sections/${sectionId}/lessons`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...newLesson, order: sec?.lessons.length ?? 0 }),
    });
    setNewLesson({ title: "", youtubeVideoId: "" });
    setAddingLesson(null);
    loadSections(courseId);
  }

  async function handleDeleteLesson(sectionId: string, lessonId: string) {
    if (!confirm("このレッスンを削除しますか？")) return;
    await fetch(`/api/admin/courses/${courseId}/sections/${sectionId}/lessons/${lessonId}`, {
      method: "DELETE",
    });
    loadSections(courseId);
  }

  if (!course) {
    return <div className="min-h-screen flex items-center justify-center text-gray-500">読み込み中...</div>;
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
        {/* Top bar */}
        <header className="bg-white border-b border-gray-200 h-12 flex items-center justify-end px-6 gap-3">
          {isDirty && (
            <span className="text-xs text-amber-600">未保存の変更あり</span>
          )}
          <button
            onClick={handleSave}
            disabled={saving}
            className="bg-gray-900 text-white text-sm px-4 py-1.5 rounded-lg hover:bg-gray-700 disabled:opacity-50"
          >
            {saving ? "保存中..." : "保存"}
          </button>
        </header>

        <main className="flex-1 max-w-3xl mx-auto w-full px-6 py-8 space-y-8">
          {/* Course details */}
          <section className="bg-white rounded-xl shadow-sm p-6 space-y-5">
            <h2 className="text-sm font-semibold text-gray-700">コース詳細</h2>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">タイトル</label>
              <input
                type="text"
                value={course.title}
                onChange={(e) => setCourse({ ...course, title: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">スラッグ</label>
              <input
                type="text"
                placeholder="my-course-slug"
                value={course.slug ?? ""}
                onChange={(e) => setCourse({ ...course, slug: e.target.value || null })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">説明</label>
              <textarea
                rows={4}
                value={course.description ?? ""}
                onChange={(e) => setCourse({ ...course, description: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">サムネイル</label>
              {course.thumbnail && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={course.thumbnail}
                  alt="サムネイル"
                  className="w-full max-h-48 object-cover rounded-lg mb-2 border border-gray-200"
                />
              )}
              <label className={`inline-flex items-center gap-2 cursor-pointer border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 ${uploading ? "opacity-50 cursor-not-allowed" : ""}`}>
                {uploading ? "アップロード中..." : "画像を選択"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  disabled={uploading}
                  onChange={handleThumbnailUpload}
                  className="sr-only"
                />
              </label>
              {course.thumbnail && (
                <button
                  type="button"
                  onClick={() => setCourse({ ...course, thumbnail: null })}
                  className="ml-3 text-xs text-red-400 hover:text-red-600"
                >
                  削除
                </button>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">価格（円）</label>
              <input
                type="number"
                min={0}
                placeholder="0 = 無料"
                value={course.price ?? ""}
                onChange={(e) =>
                  setCourse({ ...course, price: e.target.value ? Number(e.target.value) : null })
                }
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={course.published}
                onChange={(e) => setCourse({ ...course, published: e.target.checked })}
                className="w-4 h-4"
              />
              <span className="text-sm text-gray-700">公開する</span>
            </label>
          </section>

          {/* Curriculum */}
          <section className="bg-white rounded-xl shadow-sm p-6 space-y-4">
            <h2 className="text-sm font-semibold text-gray-700">カリキュラム</h2>

            {sections.map((sec) => (
              <div key={sec.id} className="border border-gray-200 rounded-lg overflow-hidden">
                <div className="flex items-center justify-between bg-gray-50 px-4 py-2.5">
                  <span className="text-sm font-medium text-gray-800">{sec.title}</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setAddingLesson(addingLesson === sec.id ? null : sec.id)}
                      className="text-xs text-blue-600 hover:underline"
                    >
                      + レッスン追加
                    </button>
                    <button
                      onClick={() => handleDeleteSection(sec.id)}
                      className="text-xs text-red-400 hover:text-red-600"
                    >
                      削除
                    </button>
                  </div>
                </div>

                {sec.lessons.length > 0 && (
                  <ul className="divide-y divide-gray-100">
                    {sec.lessons.map((l) => (
                      <li key={l.id} className="flex items-center justify-between px-4 py-2 text-sm text-gray-700">
                        <div className="flex items-center gap-2">
                          <span className="text-gray-400 text-xs w-4">{l.order + 1}</span>
                          <span>{l.title}</span>
                          <span className="text-gray-400 text-xs">({l.youtubeVideoId})</span>
                        </div>
                        <button
                          onClick={() => handleDeleteLesson(sec.id, l.id)}
                          className="text-xs text-red-400 hover:text-red-600"
                        >
                          削除
                        </button>
                      </li>
                    ))}
                  </ul>
                )}

                {addingLesson === sec.id && (
                  <form
                    onSubmit={(e) => handleAddLesson(sec.id, e)}
                    className="flex gap-2 px-4 py-3 bg-blue-50 border-t border-blue-100"
                  >
                    <input
                      type="text"
                      placeholder="レッスンタイトル"
                      autoFocus
                      value={newLesson.title}
                      onChange={(e) => setNewLesson((p) => ({ ...p, title: e.target.value }))}
                      className="flex-1 border border-gray-300 rounded-lg px-3 py-1.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <input
                      type="text"
                      placeholder="YouTube Video ID"
                      value={newLesson.youtubeVideoId}
                      onChange={(e) => setNewLesson((p) => ({ ...p, youtubeVideoId: e.target.value }))}
                      className="w-36 border border-gray-300 rounded-lg px-3 py-1.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <button type="submit" className="bg-blue-600 text-white px-3 py-1.5 rounded-lg text-sm hover:bg-blue-700">
                      追加
                    </button>
                    <button
                      type="button"
                      onClick={() => setAddingLesson(null)}
                      className="text-gray-500 px-2 py-1.5 text-sm hover:text-gray-700"
                    >
                      キャンセル
                    </button>
                  </form>
                )}
              </div>
            ))}

            {addingSection ? (
              <form onSubmit={handleAddSection} className="flex gap-2">
                <input
                  type="text"
                  placeholder="セクション名"
                  autoFocus
                  value={newSectionTitle}
                  onChange={(e) => setNewSectionTitle(e.target.value)}
                  className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button type="submit" className="bg-gray-900 text-white px-4 py-2 rounded-lg text-sm hover:bg-gray-700">
                  追加
                </button>
                <button
                  type="button"
                  onClick={() => { setAddingSection(false); setNewSectionTitle(""); }}
                  className="text-gray-500 px-3 py-2 text-sm hover:text-gray-700"
                >
                  キャンセル
                </button>
              </form>
            ) : (
              <button
                onClick={() => setAddingSection(true)}
                className="w-full text-sm text-gray-500 border border-dashed border-gray-300 rounded-lg py-2.5 hover:border-gray-400 hover:text-gray-700"
              >
                + セクションを追加
              </button>
            )}
          </section>

          {/* Danger zone */}
          <section className="flex justify-end">
            <button
              onClick={handleDeleteCourse}
              className="text-sm text-red-500 hover:text-red-700"
            >
              このコースを削除する
            </button>
          </section>
        </main>
      </div>
    </div>
  );
}
