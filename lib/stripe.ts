import Stripe from "stripe";

// STRIPE_SECRET_KEY 未設定時（ビルド時など）はダミーキーでインスタンス化してスローを防ぐ
export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY ?? "sk_test_placeholder", {
  apiVersion: "2026-04-22.dahlia",
});
