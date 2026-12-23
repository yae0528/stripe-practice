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
    <main className="p-8">
      <h1 className="text-2xl font-bold">stripe-practice</h1>
      <p className="mt-2">Stripeで購入を試すアプリです。</p>
      <ul className="mt-4 list-disc pl-6">
        <li>
          {data ? (
            <form action={signOut}>
              <button className="cursor-pointer text-blue-500 underline">ログアウト</button>
            </form>
          ) : (
            <Link href="/login" className="text-blue-500 underline">
              ログイン
            </Link>
          )}
        </li>
        <li>
          <Link href="/private" className="text-blue-500 underline">
            会員ページ（ログインした人だけ）
          </Link>
        </li>
        <li>
          <Link href="/premium" className="text-blue-500 underline">
            プレミアムページ（購入した人だけ）
          </Link>
        </li>
      </ul>

      <section className="mt-8 max-w-sm rounded border p-4">
        {price ? (
          <>
            <h2 className="text-xl font-bold">{product?.name}</h2>
            {/* 価格は円（JPY）で作った前提。円は小数点がないので、unit_amount がそのまま金額 */}
            <p className="mt-2">{price.unit_amount}円</p>
            {!data ? (
              <Link href="/login?next=/checkout" className="mt-4 inline-block text-blue-500 underline">
                ログインして購入
              </Link>
            ) : purchased ? (
              <Link href="/premium" className="mt-4 inline-block text-blue-500 underline">
                購入済みです。プレミアムページへ
              </Link>
            ) : (
              <form action={startCheckout} className="mt-4">
                <button className="cursor-pointer rounded bg-blue-500 px-6 py-2 text-white">購入する</button>
              </form>
            )}
          </>
        ) : (
          <p>商品が見つかりません。lookup key を確認してください。</p>
        )}
      </section>
      {message && <p className="mt-4">{message}</p>}
    </main>
  );
}