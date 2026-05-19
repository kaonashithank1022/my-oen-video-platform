import type { Course, Enrollment, Lesson, LessonProgress, Section, User } from "@/lib/db/schema";

export function makeUser(overrides: Partial<User> = {}): User {
  return {
    id: "user-1",
    name: "テストユーザー",
    email: "test@example.com",
    emailVerified: true,
    image: null,
    role: "user",
    createdAt: new Date("2026-01-01"),
    updatedAt: new Date("2026-01-01"),
    ...overrides,
  };
}

export function makeAdminUser(overrides: Partial<User> = {}): User {
  return makeUser({ id: "admin-1", role: "admin", email: "admin@example.com", ...overrides });
}

export function makeCourse(overrides: Partial<Course> = {}): Course {
  return {
    id: "course-1",
    title: "テストコース",
    description: "テスト用コース説明",
    thumbnail: null,
    published: true,
    createdAt: new Date("2026-01-01"),
    updatedAt: new Date("2026-01-01"),
    ...overrides,
  };
}

export function makeSection(overrides: Partial<Section> = {}): Section {
  return {
    id: "section-1",
    courseId: "course-1",
    title: "セクション1",
    order: 0,
    createdAt: new Date("2026-01-01"),
    ...overrides,
  };
}

export function makeLesson(overrides: Partial<Lesson> = {}): Lesson {
  return {
    id: "lesson-1",
    sectionId: "section-1",
    title: "レッスン1",
    youtubeVideoId: "dQw4w9WgXcQ",
    duration: null,
    order: 0,
    createdAt: new Date("2026-01-01"),
    ...overrides,
  };
}

export function makeEnrollment(overrides: Partial<Enrollment> = {}): Enrollment {
  return {
    id: "enrollment-1",
    userId: "user-1",
    courseId: "course-1",
    enrolledAt: new Date("2026-01-01"),
    ...overrides,
  };
}

export function makeLessonProgress(overrides: Partial<LessonProgress> = {}): LessonProgress {
  return {
    id: "progress-1",
    userId: "user-1",
    lessonId: "lesson-1",
    completedAt: new Date("2026-01-01"),
    ...overrides,
  };
}

export function makeSession(user: User) {
  return {
    user,
    session: { id: "session-1", userId: user.id, expiresAt: new Date("2099-01-01"), token: "tok" },
  };
}
