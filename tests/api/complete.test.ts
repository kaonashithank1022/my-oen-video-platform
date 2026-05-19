import { describe, it, expect, vi, beforeEach } from "vitest";
import { makeLessonProgress, makeSession, makeUser } from "../factories";

vi.mock("@/lib/db", () => ({
  db: {
    query: {
      lessonProgress: { findFirst: vi.fn() },
    },
    insert: vi.fn(),
  },
}));
vi.mock("@/lib/auth", () => ({
  auth: { api: { getSession: vi.fn() } },
}));
vi.mock("@/lib/utils", () => ({ generateId: () => "new-id" }));

import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { POST } from "@/app/api/lessons/[lessonId]/complete/route";

const mockFindFirst = db.query.lessonProgress.findFirst as ReturnType<typeof vi.fn>;
const mockInsert = db.insert as ReturnType<typeof vi.fn>;
const mockGetSession = auth.api.getSession as ReturnType<typeof vi.fn>;

function makeRequest() {
  return new Request("http://localhost/api/lessons/lesson-1/complete", {
    method: "POST",
  });
}

function makeParams(lessonId = "lesson-1") {
  return Promise.resolve({ lessonId });
}

describe("POST /api/lessons/[lessonId]/complete", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockInsert.mockReturnValue({ values: vi.fn().mockResolvedValue(undefined) });
  });

  it("未ログインの場合 401 を返す", async () => {
    mockGetSession.mockResolvedValue(null);

    const res = await POST(makeRequest(), { params: makeParams() });

    expect(res.status).toBe(401);
  });

  it("初回完了マークで lessonProgress を INSERT して 201 を返す", async () => {
    mockGetSession.mockResolvedValue(makeSession(makeUser()));
    mockFindFirst.mockResolvedValue(null);

    const res = await POST(makeRequest(), { params: makeParams() });

    expect(res.status).toBe(201);
    const body = await res.json();
    expect(body.completed).toBe(true);
    expect(mockInsert).toHaveBeenCalledOnce();
  });

  it("すでに完了済みの場合は INSERT せず 200 を返す", async () => {
    mockGetSession.mockResolvedValue(makeSession(makeUser()));
    mockFindFirst.mockResolvedValue(makeLessonProgress());

    const res = await POST(makeRequest(), { params: makeParams() });

    expect(res.status).toBe(200);
    expect(mockInsert).not.toHaveBeenCalled();
  });

  it("異なるユーザーの完了記録は別扱いになる（userId が異なれば findFirst が null を返す）", async () => {
    const otherUser = makeUser({ id: "user-2" });
    mockGetSession.mockResolvedValue(makeSession(otherUser));
    mockFindFirst.mockResolvedValue(null); // user-2 は未完了

    const res = await POST(makeRequest(), { params: makeParams() });

    expect(res.status).toBe(201);
    expect(mockInsert).toHaveBeenCalledOnce();
  });
});
