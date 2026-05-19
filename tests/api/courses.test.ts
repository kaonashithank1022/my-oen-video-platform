import { describe, it, expect, vi, beforeEach } from "vitest";
import { makeCourse } from "../factories";

vi.mock("@/lib/db", () => ({
  db: {
    select: vi.fn(),
  },
}));

import { db } from "@/lib/db";
import { GET } from "@/app/api/courses/route";

const mockSelect = db.select as ReturnType<typeof vi.fn>;

function makeSelectChain(result: unknown[]) {
  return {
    from: vi.fn().mockReturnValue({
      where: vi.fn().mockReturnValue({
        orderBy: vi.fn().mockResolvedValue(result),
      }),
    }),
  };
}

describe("GET /api/courses", () => {
  beforeEach(() => vi.clearAllMocks());

  it("公開コースの一覧を返す", async () => {
    const courses = [makeCourse(), makeCourse({ id: "course-2", title: "コース2" })];
    mockSelect.mockReturnValue(makeSelectChain(courses));

    const res = await GET();

    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body).toHaveLength(2);
    expect(body[0].id).toBe("course-1");
    expect(body[1].id).toBe("course-2");
  });

  it("コースが0件の場合は空配列を返す", async () => {
    mockSelect.mockReturnValue(makeSelectChain([]));

    const res = await GET();

    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body).toEqual([]);
  });
});
