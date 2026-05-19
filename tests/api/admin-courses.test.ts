import { describe, it, expect, vi, beforeEach } from "vitest";
import { makeAdminUser, makeCourse, makeSession, makeUser } from "../factories";

vi.mock("@/lib/db", () => ({
  db: {
    select: vi.fn(),
    insert: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
}));
vi.mock("@/lib/auth", () => ({
  auth: { api: { getSession: vi.fn() } },
}));
vi.mock("@/lib/utils", () => ({ generateId: () => "new-id" }));

import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { GET, POST } from "@/app/api/admin/courses/route";

const mockSelect = db.select as ReturnType<typeof vi.fn>;
const mockInsert = db.insert as ReturnType<typeof vi.fn>;
const mockGetSession = auth.api.getSession as ReturnType<typeof vi.fn>;

function makeSelectChain(result: unknown[]) {
  return {
    from: vi.fn().mockReturnValue({
      orderBy: vi.fn().mockResolvedValue(result),
    }),
  };
}

function makeInsertChain(result: unknown) {
  return {
    values: vi.fn().mockReturnValue({
      returning: vi.fn().mockResolvedValue([result]),
    }),
  };
}

function makePostRequest(body: object) {
  return new Request("http://localhost/api/admin/courses", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("GET /api/admin/courses", () => {
  beforeEach(() => vi.clearAllMocks());

  it("管理者でない場合 403 を返す", async () => {
    mockGetSession.mockResolvedValue(makeSession(makeUser())); // role: "user"

    const res = await GET();

    expect(res.status).toBe(403);
  });

  it("未ログインの場合 401 を返す", async () => {
    mockGetSession.mockResolvedValue(null);

    const res = await GET();

    expect(res.status).toBe(401);
  });

  it("管理者はコース全件（非公開含む）を取得できる", async () => {
    mockGetSession.mockResolvedValue(makeSession(makeAdminUser()));
    const courses = [
      makeCourse({ published: true }),
      makeCourse({ id: "course-2", published: false }),
    ];
    mockSelect.mockReturnValue(makeSelectChain(courses));

    const res = await GET();

    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body).toHaveLength(2);
  });
});

describe("POST /api/admin/courses", () => {
  beforeEach(() => vi.clearAllMocks());

  it("管理者でない場合 403 を返す", async () => {
    mockGetSession.mockResolvedValue(makeSession(makeUser()));

    const res = await POST(makePostRequest({ title: "新コース" }));

    expect(res.status).toBe(403);
  });

  it("title がない場合 400 を返す", async () => {
    mockGetSession.mockResolvedValue(makeSession(makeAdminUser()));

    const res = await POST(makePostRequest({ description: "説明のみ" }));

    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.error).toBe("title is required");
  });

  it("管理者はコースを作成できる（201 + 作成データを返す）", async () => {
    mockGetSession.mockResolvedValue(makeSession(makeAdminUser()));
    const created = makeCourse({ id: "new-id", title: "新コース" });
    mockInsert.mockReturnValue(makeInsertChain(created));

    const res = await POST(makePostRequest({ title: "新コース" }));

    expect(res.status).toBe(201);
    const body = await res.json();
    expect(body.id).toBe("new-id");
    expect(body.title).toBe("新コース");
    expect(mockInsert).toHaveBeenCalledOnce();
  });

  it("description と thumbnail は省略可能", async () => {
    mockGetSession.mockResolvedValue(makeSession(makeAdminUser()));
    const created = makeCourse({ id: "new-id", title: "タイトルのみ", description: null });
    mockInsert.mockReturnValue(makeInsertChain(created));

    const res = await POST(makePostRequest({ title: "タイトルのみ" }));

    expect(res.status).toBe(201);
  });
});
