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

    const purchasedDate = new Date(purchase.created_at).toLocaleDateString("ja-JP", {
        year: "numeric",
        month: "long",
        day: "numeric",
    });

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900">
            {/* ナビゲーションバー */}
            <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
                <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
                    <Link href="/" className="flex items-center gap-2 text-lg font-bold tracking-tight">
                        <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-sm text-white">
                            S
                        </span>
                        <span>stripe-practice</span>
                    </Link>

                    <nav className="flex items-center gap-4 text-sm font-medium">
                        <span className="hidden text-xs text-slate-500 sm:inline">
                            {data.claims.email}
                        </span>
                        <Link
                            href="/"
                            className="rounded-full border border-slate-300 px-4 py-1.5 text-slate-700 transition hover:bg-slate-100"
                        >
                            トップへ戻る
                        </Link>
                    </nav>
                </div>
            </header>

            {/* ヒーローヘッダー */}
            <section className="bg-slate-900 py-12 text-white">
                <div className="mx-auto max-w-6xl px-4 sm:px-6">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-300">
                        <span>✓</span>
                        <span>購入済み・プレミアム会員</span>
                    </span>
                    <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
                        プレミアムコンテンツ
                    </h1>
                    <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
                        ご購入ありがとうございます。このページは購入が確認されたアカウント（{data.claims.email}）だけが閲覧できる限定エリアです。
                    </p>
                </div>
            </section>

            {/* メインコンテンツ */}
            <main className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-3">
                {/* 左カラム：コンテンツエリア */}
                <div className="space-y-6 lg:col-span-2">
                    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                        <h2 className="text-xl font-bold text-slate-900">限定コンテンツ</h2>
                        <p className="mt-2 text-sm leading-relaxed text-slate-600">
                            このページ（<code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs font-semibold text-slate-800">src/app/premium/page.tsx</code>）を編集すると、動画・記事・資料ダウンロードなど、購入した人だけが見られる独自の画面に自由に作り変えられます。
                        </p>

                        <div className="mt-6 grid gap-4 sm:grid-cols-2">
                            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                                <span className="text-xs font-semibold text-emerald-700">Lesson 01</span>
                                <h3 className="mt-1 font-bold text-slate-900">はじめにお読みください</h3>
                                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                                    購入ありがとうございます。ここに案内文や最初の動画埋め込みを配置できます。
                                </p>
                            </div>
                            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                                <span className="text-xs font-semibold text-emerald-700">Lesson 02</span>
                                <h3 className="mt-1 font-bold text-slate-900">限定資料・特典</h3>
                                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                                    PDFリンクやテンプレートなど、会員だけの特典コンテンツを追加する場所です。
                                </p>
                            </div>
                        </div>
                    </section>
                </div>

                {/* 右カラム：アカウント・購入情報 */}
                <aside className="lg:col-span-1">
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                        <h3 className="text-sm font-bold text-slate-900">ご購入情報</h3>
                        <dl className="mt-4 space-y-3 text-sm">
                            <div className="flex justify-between gap-2 border-b border-slate-100 pb-2">
                                <dt className="text-slate-500">ステータス</dt>
                                <dd className="font-semibold text-emerald-600">有効</dd>
                            </div>
                            <div className="flex justify-between gap-2 border-b border-slate-100 pb-2">
                                <dt className="text-slate-500">購入日</dt>
                                <dd className="font-medium text-slate-900">{purchasedDate}</dd>
                            </div>
                            <div>
                                <dt className="text-slate-500">ログイン中</dt>
                                <dd className="mt-0.5 break-all font-medium text-slate-900">
                                    {data.claims.email}
                                </dd>
                            </div>
                        </dl>

                        <Link
                            href="/"
                            className="mt-6 block w-full rounded-xl bg-slate-900 px-6 py-3 text-center text-sm font-bold text-white transition hover:bg-slate-700"
                        >
                            トップページへ戻る
                        </Link>
                    </div>
                </aside>
            </main>
        </div>
    );
}