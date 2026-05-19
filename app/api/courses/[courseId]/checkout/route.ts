import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { course, enrollment } from "@/lib/db/schema";
import { stripe } from "@/lib/stripe";
import { and, eq } from "drizzle-orm";
import { headers } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ courseId: string }> }
) {
  const { courseId } = await params;
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const courseData = await db.query.course.findFirst({
    where: eq(course.id, courseId),
  });

  if (!courseData || !courseData.published) {
    return NextResponse.json({ error: "Course not found" }, { status: 404 });
  }

  if (!courseData.price || courseData.price <= 0) {
    return NextResponse.json({ error: "This course is free" }, { status: 400 });
  }

  const existing = await db.query.enrollment.findFirst({
    where: and(
      eq(enrollment.userId, session.user.id),
      eq(enrollment.courseId, courseId)
    ),
  });

  if (existing) {
    return NextResponse.json({ error: "Already enrolled" }, { status: 400 });
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL!;

  const checkoutSession = await stripe.checkout.sessions.create({
    mode: "payment",
    line_items: [
      {
        price_data: {
          currency: "jpy",
          unit_amount: courseData.price,
          product_data: {
            name: courseData.title,
            ...(courseData.description && { description: courseData.description }),
            ...(courseData.thumbnail && { images: [courseData.thumbnail] }),
          },
        },
        quantity: 1,
      },
    ],
    metadata: {
      courseId,
      userId: session.user.id,
    },
    success_url: `${appUrl}/courses/${courseId}?payment=success`,
    cancel_url: `${appUrl}/courses/${courseId}`,
  });

  return NextResponse.json({ url: checkoutSession.url });
}
