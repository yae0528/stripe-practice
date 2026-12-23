import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/utils/supabase/server";

// このページは開くたびにログイン状態と購入を確かめるので、あらかじめ作っておかない
export const instant = false;

export default async function PremiumPage() {
    // ここから先は、ページを開いた人ごとに、そのときに処理する
    await connection();

    const supabase = await createClient();
    // サーバー側でログイン状態を確かめる
    const { data } = await supabase.auth.getClaims();
    if (!data) {
        redirect("/login?next=/premium");
    }

    // 購入記録があるかを確かめる（URLやブラウザの情報ではなく、Supabaseの記録で判断する）
    const { data: purchase } = await supabase
        .from("purchases")
        .select("created_at")
        .eq("user_id", data.claims.sub)
        .maybeSingle();
    if (!purchase) {
        redirect(`/?message=${encodeURIComponent("プレミアムページは、購入した人だけが見られます。")}`);
    }

    return (
        <main className="p-8">
            <h1 className="text-2xl font-bold">プレミアムページ</h1>
            <p className="mt-2">ご購入ありがとうございます。</p>
            <p className="mt-2">
                このページ（app/premium/page.tsx）を編集すると、購入した人だけが見られる独自の画面にできます。
            </p>
            <p className="mt-2">ログイン中：{data.claims.email}</p>
            <Link href="/" className="mt-4 inline-block text-blue-500 underline">
                トップに戻る
            </Link>
        </main>
    );
}