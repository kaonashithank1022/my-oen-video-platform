import { db } from "@/lib/db";
import { enrollment } from "@/lib/db/schema";
import { stripe } from "@/lib/stripe";
import { generateId } from "@/lib/utils";
import { and, eq } from "drizzle-orm";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import Stripe from "stripe";

export async function POST(request: Request) {
  const body = await request.text();
  const sig = (await headers()).get("stripe-signature");

  if (!sig) {
    return NextResponse.json({ error: "Missing stripe-signature" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch {
    return NextResponse.json({ error: "Webhook signature verification failed" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const { courseId, userId } = session.metadata ?? {};

    if (!courseId || !userId) {
      return NextResponse.json({ error: "Missing metadata" }, { status: 400 });
    }

    const existing = await db.query.enrollment.findFirst({
      where: and(
        eq(enrollment.userId, userId),
        eq(enrollment.courseId, courseId)
      ),
    });

    if (!existing) {
      await db.insert(enrollment).values({
        id: generateId(),
        userId,
        courseId,
        paidAt: new Date(),
      });
    }
  }

  return NextResponse.json({ received: true });
}
