"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

interface VideoPlayerProps {
  lessonId: string;
  youtubeVideoId: string;
  isCompleted: boolean;
  nextLessonHref?: string;
}

export function VideoPlayer({
  lessonId,
  youtubeVideoId,
  isCompleted: initialCompleted,
  nextLessonHref,
}: VideoPlayerProps) {
  const router = useRouter();
  const [completed, setCompleted] = useState(initialCompleted);
  const [loading, setLoading] = useState(false);

  async function handleComplete() {
    if (completed) return;
    setLoading(true);

    await fetch(`/api/lessons/${lessonId}/complete`, { method: "POST" });

    setCompleted(true);
    setLoading(false);
    router.refresh();
  }

  return (
    <div className="space-y-4">
      <div className="relative aspect-video bg-black rounded-xl overflow-hidden">
        <iframe
          src={`https://www.youtube.com/embed/${youtubeVideoId}`}
          title="Lesson video"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="absolute inset-0 w-full h-full"
        />
      </div>

      <div className="flex items-center gap-4">
        {completed ? (
          <span className="inline-flex items-center gap-2 text-green-600 font-medium">
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                clipRule="evenodd"
              />
            </svg>
            完了済み
          </span>
        ) : (
          <button
            onClick={handleComplete}
            disabled={loading}
            className="bg-green-600 text-white px-5 py-2 rounded-lg font-medium hover:bg-green-700 disabled:opacity-50"
          >
            {loading ? "処理中..." : "このレッスンを完了にする"}
          </button>
        )}

        {nextLessonHref && (
          <a
            href={nextLessonHref}
            className="text-blue-600 hover:underline text-sm"
          >
            次のレッスンへ →
          </a>
        )}
      </div>
    </div>
  );
}
