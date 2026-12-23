import Link from "next/link";
import { signIn, signUp } from "@/app/actions";

// このページはURLの ?next= や ?message= を読むので、あらかじめ作っておかない
export const instant = false;

export default async function LoginPage({
    searchParams,
}: {
    searchParams: Promise<{ next?: string; message?: string }>;
}) {
    const { next, message } = await searchParams;

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900">
            {/* ナビゲーションバー */}
            <header className="border-b border-slate-200 bg-white/90 backdrop-blur">
                <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
                    <Link href="/" className="flex items-center gap-2 text-lg font-bold tracking-tight">
                        <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-sm text-white">
                            S
                        </span>
                        <span>stripe-practice</span>
                    </Link>
                    <Link
                        href="/"
                        className="text-sm font-medium text-slate-600 transition hover:text-slate-900"
                    >
                        ← トップへ戻る
                    </Link>
                </div>
            </header>

            {/* ログインカード */}
            <main className="mx-auto flex max-w-md flex-col justify-center px-4 py-16 sm:px-6">
                <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">ログイン</h1>
                    <p className="mt-2 text-sm text-slate-600">
                        初めての人は「新規登録」、登録済みの人は「ログイン」を押してください。
                    </p>

                    {message && (
                        <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                            {message}
                        </div>
                    )}

                    <form className="mt-6 space-y-4">
                        {/* ログインの後に移る場所（会員ページから来たときは /private） */}
                        <input type="hidden" name="next" value={next ?? "/"} />

                        <div>
                            <label
                                htmlFor="email"
                                className="mb-1.5 block text-sm font-medium text-slate-700"
                            >
                                メールアドレス
                            </label>
                            <input
                                id="email"
                                type="email"
                                name="email"
                                required
                                className="block w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                                placeholder="you@example.com"
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="password"
                                className="mb-1.5 block text-sm font-medium text-slate-700"
                            >
                                パスワード（6文字以上）
                            </label>
                            <input
                                id="password"
                                type="password"
                                name="password"
                                required
                                minLength={6}
                                className="block w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                                placeholder="••••••••"
                            />
                        </div>

                        <div className="flex flex-col gap-2.5 pt-2">
                            <button
                                formAction={signIn}
                                className="w-full cursor-pointer rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700"
                            >
                                ログイン
                            </button>
                            <button
                                formAction={signUp}
                                className="w-full cursor-pointer rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
                            >
                                新規登録
                            </button>
                        </div>
                    </form>
                </div>
            </main>
        </div>
    );
}