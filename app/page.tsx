import Link from "next/link";
import type Stripe from "stripe";
import { connection } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { getPremiumPrice } from "@/utils/stripe/server";
import { signOut, startCheckout } from "@/app/actions";

// このページは開くたびにログイン状態を確かめるので、あらかじめ作っておかない
export const instant = false;

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ message?: string }>;
}) {
  // ここから先は、ページを開いた人ごとに、そのときに処理する
  await connection();

  const supabase = await createClient();
  // ログインしているかどうかを確かめる（ログインしていなければ data は null）
  const { data } = await supabase.auth.getClaims();

  // ログインしていれば、購入済みかどうかを確かめる（RLSで自分の行だけ読める）
  let purchased = false;
  if (data) {
    const { data: purchase } = await supabase
      .from("purchases")
      .select("user_id")
      .eq("user_id", data.claims.sub)
      .maybeSingle();
    purchased = purchase !== null;
  }

  // 商品名と金額は、Stripeのダッシュボードから読み込む
  const price = await getPremiumPrice();
  const product = price?.product as Stripe.Product | undefined;

  const { message } = await searchParams;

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
            <Link href="/private" className="text-slate-600 transition hover:text-slate-900">
              会員ページ
            </Link>
            <Link href="/premium" className="text-slate-600 transition hover:text-slate-900">
              プレミアム
            </Link>
            {data ? (
              <form action={signOut}>
                <button className="cursor-pointer rounded-full border border-slate-300 px-4 py-1.5 text-slate-700 transition hover:bg-slate-100">
                  ログアウト
                </button>
              </form>
            ) : (
              <Link
                href="/login"
                className="rounded-full bg-slate-900 px-4 py-1.5 text-white transition hover:bg-slate-700"
              >
                ログイン
              </Link>
            )}
          </nav>
        </div>
      </header>

      {/* メッセージ通知（あれば表示） */}
      {message && (
        <div className="mx-auto mt-6 max-w-6xl px-4 sm:px-6">
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            {message}
          </div>
        </div>
      )}

      {/* ヒーローセクション */}
      <section className="bg-slate-900 py-14 text-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <span className="inline-block rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-300">
            買い切り型・オンラインコンテンツ
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
            {product?.name ?? "プレミアムコンテンツ"}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300">
            Next.js・Supabase・Stripe を組み合わせた決済体験を試せる学習用プラットフォームです。
            一度購入すると、PCでもスマホでもプレミアムページへいつでもアクセスできます。
          </p>
        </div>
      </section>

      {/* メインコンテンツ（左：詳細 / 右：購入カード） */}
      <main className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-3">
        {/* 左カラム：コンテンツ紹介 */}
        <div className="space-y-6 lg:col-span-2">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-slate-900">このコンテンツに含まれる内容</h2>
            <ul className="mt-4 grid gap-3 text-sm text-slate-700 sm:grid-cols-2">
              {[
                "プレミアム限定ページの閲覧権限",
                "Stripeの安全な決済チェックアウト",
                "Webhookによる自動購入記録",
                "PC・スマホでのマルチデバイス対応",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="mt-0.5 text-emerald-600">✓</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-slate-900">利用の流れ</h2>
            <ol className="mt-4 space-y-4 text-sm text-slate-700">
              <li className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 font-bold text-slate-900">
                  1
                </span>
                <div>
                  <p className="font-semibold text-slate-900">アカウントでログイン</p>
                  <p className="text-slate-600">メールアドレスとパスワードでログインします。</p>
                </div>
              </li>
              <li className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 font-bold text-slate-900">
                  2
                </span>
                <div>
                  <p className="font-semibold text-slate-900">Stripeで安全にお支払い</p>
                  <p className="text-slate-600">テスト環境では専用カード番号で体験できます。</p>
                </div>
              </li>
              <li className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 font-bold text-slate-900">
                  3
                </span>
                <div>
                  <p className="font-semibold text-slate-900">プレミアムページが解放</p>
                  <p className="text-slate-600">購入確認後すぐに限定コンテンツを見られます。</p>
                </div>
              </li>
            </ol>
          </section>
        </div>

        {/* 右カラム：購入カード */}
        <aside className="lg:col-span-1">
          <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-md">
            {price ? (
              <>
                <p className="text-sm font-medium text-slate-500">買い切り価格（税込）</p>
                {/* 価格は円（JPY）で作った前提。円は小数点がないので、unit_amount がそのまま金額 */}
                <p className="mt-1 text-4xl font-extrabold tracking-tight text-slate-900">
                  {price.unit_amount?.toLocaleString() ?? 0}
                  <span className="ml-1 text-lg font-bold text-slate-600">円</span>
                </p>

                <div className="mt-6">
                  {!data ? (
                    <Link
                      href="/login?next=/checkout"
                      className="block w-full rounded-xl bg-emerald-600 px-6 py-3.5 text-center text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700"
                    >
                      ログインして購入する
                    </Link>
                  ) : purchased ? (
                    <Link
                      href="/premium"
                      className="block w-full rounded-xl bg-slate-900 px-6 py-3.5 text-center text-sm font-bold text-white shadow-sm transition hover:bg-slate-700"
                    >
                      購入済み・プレミアムページへ
                    </Link>
                  ) : (
                    <form action={startCheckout}>
                      <button className="w-full cursor-pointer rounded-xl bg-emerald-600 px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700">
                        購入する
                      </button>
                    </form>
                  )}
                </div>

                <ul className="mt-6 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-500">
                  <li>・1回のお支払いで無期限にアクセス可能</li>
                  <li>・Stripeによる暗号化決済（サンドボックス環境）</li>
                </ul>
              </>
            ) : (
              <p className="text-sm text-rose-600">
                商品が見つかりません。lookup key を確認してください。
              </p>
            )}
          </div>
        </aside>
      </main>
    </div>
  );
}