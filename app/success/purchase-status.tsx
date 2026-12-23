"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { createClient } from "@/utils/supabase/client";

// ブラウザで動く部品。Supabase Realtime で、自分の購入記録が追加されるのを待つ
export default function PurchaseStatus({ userId, initialDone }: { userId: string; initialDone: boolean }) {
    const [done, setDone] = useState(initialDone);

    useEffect(() => {
        if (done) {
            return;
        }
        const supabase = createClient();
        let channel: RealtimeChannel | null = null;
        let stopped = false;

        async function start() {
            // ログイン情報（Cookie）を、Realtimeにも渡してから待ち始める。
            // 渡さないと「ログインしていない人」として扱われ、RLSで知らせが届かない
            const { data } = await supabase.auth.getSession();
            await supabase.realtime.setAuth(data.session?.access_token ?? null);
            if (stopped) {
                return;
            }
            channel = supabase
                .channel("my-purchase")
                // purchases に自分の行が追加されたら（Webhookが記録したら）知らせてもらう
                .on(
                    "postgres_changes",
                    { event: "INSERT", schema: "public", table: "purchases", filter: `user_id=eq.${userId}` },
                    () => setDone(true)
                )
                .subscribe(async (status) => {
                    // 待ち始める前に記録されていた場合に備えて、待ち始めたときにもう一度確かめる
                    if (status === "SUBSCRIBED") {
                        const { data } = await supabase
                            .from("purchases")
                            .select("user_id")
                            .eq("user_id", userId)
                            .maybeSingle();
                        if (data) {
                            setDone(true);
                        }
                    }
                });
        }
        start();

        // このページを離れたら、待つのをやめる
        return () => {
            stopped = true;
            if (channel) {
                supabase.removeChannel(channel);
            }
        };
    }, [userId, done]);

    if (!done) {
        return <p className="mt-2">購入を確認しています…（Stripeからの知らせを待っています）</p>;
    }
    return (
        <>
            <p className="mt-2">購入が確認できました。</p>
            <Link href="/premium" className="mt-4 inline-block text-blue-500 underline">
                プレミアムページへ
            </Link>
        </>
    );
}