import { sql } from "drizzle-orm";
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const user = sqliteTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: integer("emailVerified", { mode: "boolean" }).notNull().default(false),
  image: text("image"),
  role: text("role", { enum: ["user", "admin"] }).notNull().default("user"),
  createdAt: integer("createdAt", { mode: "timestamp" }).notNull().default(sql`(unixepoch())`),
  updatedAt: integer("updatedAt", { mode: "timestamp" }).notNull().default(sql`(unixepoch())`),
});

export const session = sqliteTable("session", {
  id: text("id").primaryKey(),
  expiresAt: integer("expiresAt", { mode: "timestamp" }).notNull(),
  token: text("token").notNull().unique(),
  createdAt: integer("createdAt", { mode: "timestamp" }).notNull().default(sql`(unixepoch())`),
  updatedAt: integer("updatedAt", { mode: "timestamp" }).notNull().default(sql`(unixepoch())`),
  ipAddress: text("ipAddress"),
  userAgent: text("userAgent"),
  userId: text("userId")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
});

export const account = sqliteTable("account", {
  id: text("id").primaryKey(),
  accountId: text("accountId").notNull(),
  providerId: text("providerId").notNull(),
  userId: text("userId")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("accessToken"),
  refreshToken: text("refreshToken"),
  idToken: text("idToken"),
  accessTokenExpiresAt: integer("accessTokenExpiresAt", { mode: "timestamp" }),
  refreshTokenExpiresAt: integer("refreshTokenExpiresAt", { mode: "timestamp" }),
  scope: text("scope"),
  password: text("password"),
  createdAt: integer("createdAt", { mode: "timestamp" }).notNull().default(sql`(unixepoch())`),
  updatedAt: integer("updatedAt", { mode: "timestamp" }).notNull().default(sql`(unixepoch())`),
});

export const verification = sqliteTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: integer("expiresAt", { mode: "timestamp" }).notNull(),
  createdAt: integer("createdAt", { mode: "timestamp" }).default(sql`(unixepoch())`),
  updatedAt: integer("updatedAt", { mode: "timestamp" }).default(sql`(unixepoch())`),
});

export const course = sqliteTable("course", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  slug: text("slug").unique(),
  description: text("description"),
  thumbnail: text("thumbnail"),
  published: integer("published", { mode: "boolean" }).notNull().default(false),
  price: integer("price"), // null or 0 = free, positive = price in yen
  createdAt: integer("createdAt", { mode: "timestamp" }).notNull().default(sql`(unixepoch())`),
  updatedAt: integer("updatedAt", { mode: "timestamp" }).notNull().default(sql`(unixepoch())`),
});

export const section = sqliteTable("section", {
  id: text("id").primaryKey(),
  courseId: text("courseId")
    .notNull()
    .references(() => course.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  order: integer("order").notNull().default(0),
  createdAt: integer("createdAt", { mode: "timestamp" }).notNull().default(sql`(unixepoch())`),
});

export const lesson = sqliteTable("lesson", {
  id: text("id").primaryKey(),
  sectionId: text("sectionId")
    .notNull()
    .references(() => section.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  youtubeVideoId: text("youtubeVideoId").notNull(),
  duration: integer("duration"),
  order: integer("order").notNull().default(0),
  createdAt: integer("createdAt", { mode: "timestamp" }).notNull().default(sql`(unixepoch())`),
});

export const enrollment = sqliteTable("enrollment", {
  id: text("id").primaryKey(),
  userId: text("userId")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  courseId: text("courseId")
    .notNull()
    .references(() => course.id, { onDelete: "cascade" }),
  enrolledAt: integer("enrolledAt", { mode: "timestamp" }).notNull().default(sql`(unixepoch())`),
  paidAt: integer("paidAt", { mode: "timestamp" }),
});

export const lessonProgress = sqliteTable("lesson_progress", {
  id: text("id").primaryKey(),
  userId: text("userId")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  lessonId: text("lessonId")
    .notNull()
    .references(() => lesson.id, { onDelete: "cascade" }),
  completedAt: integer("completedAt", { mode: "timestamp" }).notNull().default(sql`(unixepoch())`),
});

export type User = typeof user.$inferSelect;
export type Course = typeof course.$inferSelect;
export type Section = typeof section.$inferSelect;
export type Lesson = typeof lesson.$inferSelect;
export type Enrollment = typeof enrollment.$inferSelect;
export type LessonProgress = typeof lessonProgress.$inferSelect;
