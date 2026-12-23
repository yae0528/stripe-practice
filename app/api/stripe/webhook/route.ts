import type Stripe from "stripe";
import { stripe } from "@/utils/stripe/server";
import { createAdminClient } from "@/utils/supabase/admin";

// Stripeから「支払いが終わった」などの知らせ（Webhook）が届く場所
export async function POST(request: Request) {
    // 署名を確かめるため、届いた中身を加工せずにそのまま読む
    const body = await request.text();
    const signature = request.headers.get("stripe-signature") ?? "";

    // 本当にStripeから届いたかを、署名と whsec_… の秘密の値で確かめる
    let event: Stripe.Event;
    try {
        event = stripe.webhooks.constructEvent(body, signature, process.env.STRIPE_WEBHOOK_SECRET!);
    } catch {
        return new Response("署名を確かめられませんでした", { status: 400 });
    }

    if (event.type === "checkout.session.completed") {
        const session = event.data.object;
        // 支払いが済んでいて、誰の購入か（SupabaseのユーザーID）が分かるときだけ記録する
        if (session.payment_status === "paid" && session.client_reference_id) {
            const supabase = createAdminClient();
            const { error } = await supabase.from("purchases").upsert(
                {
                    user_id: session.client_reference_id,
                    stripe_session_id: session.id,
                    amount: session.amount_total ?? 0,
                    currency: session.currency ?? "jpy",
                },
                // 同じ知らせが2回届いても、記録は1つだけにする
                { onConflict: "user_id", ignoreDuplicates: true }
            );
            if (error) {
                // 失敗を返すと、Stripeが後でもう一度送ってくれる
                return new Response("記録できませんでした", { status: 500 });
            }
        }
    }

    return new Response("ok");
}