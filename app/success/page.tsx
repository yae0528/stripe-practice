import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/utils/supabase/server";
import PurchaseStatus from "./purchase-status";

// このページは開くたびにログイン状態を確かめるので、あらかじめ作っておかない
export const instant = false;

// Stripeの支払いページから戻ってくる場所
export default async function SuccessPage() {
    // ここから先は、ページを開いた人ごとに、そのときに処理する
    await connection();

    const supabase = await createClient();
    const { data } = await supabase.auth.getClaims();
    if (!data) {
        redirect("/login?next=/success");
    }

    // Webhookがもう届いていれば、購入記録がある（まだなら、ブラウザで待つ）
    const { data: purchase } = await supabase
        .from("purchases")
        .select("user_id")
        .eq("user_id", data.claims.sub)
        .maybeSingle();

    return (
        <main className="p-8">
            <h1 className="text-2xl font-bold">お支払いありがとうございます</h1>
            <PurchaseStatus userId={data.claims.sub} initialDone={purchase !== null} />
            <Link href="/" className="mt-4 block text-blue-500 underline">
                トップに戻る
            </Link>
        </main>
    );
}