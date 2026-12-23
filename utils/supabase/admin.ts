import { createClient } from "@supabase/supabase-js";

// RLSを無視できる強い鍵（Secret key）でSupabaseにつなぐ。
// ログイン中の人に関係なく書き込めるので、Webhookの処理の中だけで使う
export function createAdminClient() {
    return createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SECRET_KEY!,
        { auth: { persistSession: false, autoRefreshToken: false } }
    );
}