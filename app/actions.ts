"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { getPremiumPrice, stripe } from "@/utils/stripe/server";

// ログインの後に移る場所。自分のサイトの中（/ で始まる場所）だけを許す
function safeNext(next: FormDataEntryValue | null) {
    const path = String(next ?? "/");
    return path.startsWith("/") && !path.startsWith("//") ? path : "/";
}

// ログイン画面に戻して、メッセージを表示する
function backToLogin(next: string, message: string): never {
    redirect(`/login?next=${encodeURIComponent(next)}&message=${encodeURIComponent(message)}`);
}

// ログイン：メールは送られない
export async function signIn(formData: FormData) {
    const next = safeNext(formData.get("next"));
    const supabase = await createClient();
    const { error } = await supabase.auth.signInWithPassword({
        email: String(formData.get("email")),
        password: String(formData.get("password")),
    });

    if (error) {
        backToLogin(next, `ログインできませんでした：${error.message}`);
    }

    // ブラウザが覚えている古いページを使わず、ログイン後の状態で作り直す
    revalidatePath("/", "layout");
    redirect(next);
}

// 新規登録：Confirm email が ON なら確認のメールが届く
export async function signUp(formData: FormData) {
    const next = safeNext(formData.get("next"));
    const origin = (await headers()).get("origin");
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signUp({
        email: String(formData.get("email")),
        password: String(formData.get("password")),
        options: {
            // 確認メールのリンクを押したときに戻ってくる場所
            emailRedirectTo: `${origin}/auth/callback?next=${encodeURIComponent(next)}`,
        },
    });

    if (error) {
        backToLogin(next, `登録できませんでした：${error.message}`);
    }
    if (data.user?.identities?.length === 0) {
        backToLogin(next, "このメールアドレスはすでに登録されています。「ログイン」を押してください。");
    }

    // Confirm email が OFF のときは、すぐログイン済みになる
    if (data.session) {
        revalidatePath("/", "layout");
        redirect(next);
    }

    backToLogin(next, "確認のメールを送りました。届いたメールのリンクを、このブラウザで開いてください。");
}

// ログアウト
export async function signOut() {
    const supabase = await createClient();
    await supabase.auth.signOut();
    // ブラウザが覚えている古いページを使わず、ログアウト後の状態で作り直す
    revalidatePath("/", "layout");
    redirect("/");
}

// 購入：Stripeの支払いページ（Checkout）を作って、そこへ移る
export async function startCheckout() {
    const supabase = await createClient();
    const { data } = await supabase.auth.getClaims();
    if (!data) {
        redirect("/login?next=/checkout");
    }

    // すでに購入済みなら、もう一度は買わせない
    const { data: purchase } = await supabase
        .from("purchases")
        .select("user_id")
        .eq("user_id", data.claims.sub)
        .maybeSingle();
    if (purchase) {
        redirect("/premium");
    }

    // 自分のサイトのURL（例：http://localhost:3000）。ボタンから来たときは origin、
    // ログイン後に /checkout から来たときは host から作る
    const h = await headers();
    const origin = h.get("origin") ?? `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}`;
    let url: string | null;
    try {
        const price = await getPremiumPrice();
        if (!price) {
            throw new Error("商品が見つかりません。lookup key を確認してください。");
        }
        const session = await stripe.checkout.sessions.create({
            mode: "payment",
            line_items: [{ price: price.id, quantity: 1 }],
            allowed_payment_method_types: ["card"], // 支払い方法はカードだけ
            client_reference_id: data.claims.sub, // 誰の購入か（SupabaseのユーザーID）。Webhookで受け取る
            customer_email: data.claims.email, // 支払いページのメールアドレスを、最初から入れておく
            success_url: `${origin}/success`, // 支払いが終わったら戻ってくる場所
            cancel_url: `${origin}/?message=${encodeURIComponent("購入をキャンセルしました")}`, // 「戻る」を押したとき
        });
        url = session.url;
    } catch (error) {
        // Stripeに断られたとき（メールアドレスの形式が違う、キーが違う など）は、トップページに理由を表示する
        const reason = error instanceof Error ? error.message : String(error);
        redirect(`/?message=${encodeURIComponent(`支払いページを開けませんでした：${reason}`)}`);
    }

    // redirect は中でエラーを投げて移動する仕組みなので、try の外で呼ぶ
    redirect(url!);
}