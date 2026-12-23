import { startCheckout } from "@/app/actions";

// ログインの後に「購入する」を続けるための場所。
// 開くと、ボタンを押したときと同じ処理で、Stripeの支払いページへ移る
export async function GET() {
    await startCheckout();
}