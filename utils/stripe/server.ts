import Stripe from "stripe";

// Stripeにつなぐ部品。Secret key を使うので、サーバーで動くコードの中だけで使う
export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

// ダッシュボードで lookup key（例：premium）を付けた価格を、商品の情報と一緒に読み込む。
// 金額や商品名はダッシュボードで管理し、コードには書かない
export async function getPremiumPrice() {
    const prices = await stripe.prices.list({
        lookup_keys: [process.env.STRIPE_PRICE_LOOKUP_KEY!],
        expand: ["data.product"],
        limit: 1,
    });
    return prices.data[0] ?? null;
} 