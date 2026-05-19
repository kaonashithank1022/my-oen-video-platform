import { describe, it, expect, vi, beforeEach } from "vitest";
import { makeEnrollment, makeSession, makeUser } from "../factories";

// DB と auth をモック（Turso への実接続を避ける）
vi.mock("@/lib/db", () => ({
  db: {
    query: {
      enrollment: { findFirst: vi.fn() },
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
import { POST } from "@/app/api/courses/[courseId]/enroll/route";

const mockFindFirst = db.query.enrollment.findFirst as ReturnType<typeof vi.fn>;
const mockInsert = db.insert as ReturnType<typeof vi.fn>;
const mockGetSession = auth.api.getSession as ReturnType<typeof vi.fn>;

function makeRequest() {
  return new Request("http://localhost/api/courses/course-1/enroll", {
    method: "POST",
  });
}

function makeParams(courseId = "course-1") {
  return Promise.resolve({ courseId });
}

describe("POST /api/courses/[courseId]/enroll", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockInsert.mockReturnValue({ values: vi.fn().mockResolvedValue(undefined) });
  });

  it("未ログインの場合 401 を返す", async () => {
    mockGetSession.mockResolvedValue(null);

    const res = await POST(makeRequest(), { params: makeParams() });

    expect(res.status).toBe(401);
    const body = await res.json();
    expect(body.error).toBe("Unauthorized");
  });

  it("初回受講登録で enrollment を INSERT して 201 を返す", async () => {
    mockGetSession.mockResolvedValue(makeSession(makeUser()));
    mockFindFirst.mockResolvedValue(null); // 未登録

    const res = await POST(makeRequest(), { params: makeParams() });

    expect(res.status).toBe(201);
    const body = await res.json();
    expect(body.enrolled).toBe(true);
    expect(mockInsert).toHaveBeenCalledOnce();
  });

  it("すでに受講登録済みの場合は INSERT せず 200 を返す", async () => {
    mockGetSession.mockResolvedValue(makeSession(makeUser()));
    mockFindFirst.mockResolvedValue(makeEnrollment()); // 登録済み

    const res = await POST(makeRequest(), { params: makeParams() });

    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.enrolled).toBe(true);
    expect(mockInsert).not.toHaveBeenCalled();
  });
});
