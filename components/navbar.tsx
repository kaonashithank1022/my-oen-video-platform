"use client";

import { signOut, useSession } from "@/lib/auth-client";
import Link from "next/link";
import { useRouter } from "next/navigation";

export function Navbar() {
  const { data: session } = useSession();
  const router = useRouter();
  const user = session?.user as ({ role?: string } & NonNullable<typeof session>["user"]) | undefined;

  async function handleSignOut() {
    await signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="bg-white border-b border-gray-200">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/courses" className="font-bold text-gray-900 text-lg">
          VideoLearn
        </Link>

        <nav className="flex items-center gap-4">
          <Link href="/courses" className="text-sm text-gray-600 hover:text-gray-900">
            コース一覧
          </Link>

          {user?.role === "admin" && (
            <Link href="/admin/courses" className="text-sm text-blue-600 hover:underline">
              管理画面
            </Link>
          )}

          {session ? (
            <button
              onClick={handleSignOut}
              className="text-sm text-gray-600 hover:text-gray-900"
            >
              ログアウト
            </button>
          ) : (
            <Link href="/login" className="text-sm bg-blue-600 text-white px-3 py-1.5 rounded-lg hover:bg-blue-700">
              ログイン
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
