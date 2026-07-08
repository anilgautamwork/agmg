import { ArrowRight, CircleUserRound, DatabaseZap, ShieldCheck } from "lucide-react";
import { useState, type FormEvent } from "react";
import { demoUsers } from "@/lib/auth";

interface LoginProps {
  onLogin: (username: string, password: string) => Promise<void> | void;
  error?: string | null;
  loading?: boolean;
}

export default function Login({ onLogin, error, loading }: LoginProps) {
  const [username, setUsername] = useState("anil");
  const [password, setPassword] = useState("anil");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await onLogin(username.trim(), password);
  }

  return (
    <main className="min-h-screen overflow-hidden px-4 py-6 text-slate-100 sm:px-6 lg:px-10">
      <div className="mx-auto grid min-h-[calc(100vh-3rem)] max-w-7xl items-stretch gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <section className="glass-panel relative overflow-hidden rounded-[2rem] p-6 sm:p-10">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(45,212,191,0.22),transparent_24%),radial-gradient(circle_at_bottom_left,rgba(251,191,36,0.15),transparent_28%)]" />
          <div className="relative flex h-full flex-col justify-between gap-10">
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-400 text-slate-950 shadow-lg shadow-teal-500/20">
                  <DatabaseZap className="h-6 w-6" />
                </div>
                <div>
                  <p className="heading-accent text-xs text-teal-200/80">AGMGCAL</p>
                  <h1 className="text-2xl font-semibold sm:text-3xl">Anil + Manish settlement dashboard</h1>
                </div>
              </div>

              <div className="max-w-2xl space-y-4">
                <p className="text-balance text-3xl font-semibold leading-tight text-white sm:text-5xl">
                  Track shared purchases, home expenses, loans, and transfers in one place.
                </p>
                <p className="max-w-xl text-sm leading-6 text-slate-300 sm:text-base">
                  Sign in with the simple demo credentials and manage the running balance with a clean
                  rupee-first dashboard. Data persists in a browser SQLite database, so the app can be
                  deployed as a static site.
                </p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
                <ShieldCheck className="mb-3 h-5 w-5 text-teal-300" />
                <p className="text-sm font-semibold text-white">Private sign-in</p>
                <p className="mt-1 text-sm text-slate-300">Only Anil and Manish can enter the dashboard.</p>
              </div>
              <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
                <CircleUserRound className="mb-3 h-5 w-5 text-amber-300" />
                <p className="text-sm font-semibold text-white">Created by default</p>
                <p className="mt-1 text-sm text-slate-300">New entries are attributed to the logged-in user.</p>
              </div>
              <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
                <ArrowRight className="mb-3 h-5 w-5 text-cyan-300" />
                <p className="text-sm font-semibold text-white">One running net</p>
                <p className="mt-1 text-sm text-slate-300">The dashboard always shows who should pay whom.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="glass-panel flex flex-col justify-center rounded-[2rem] p-6 sm:p-10">
          <div className="mx-auto w-full max-w-md">
            <div className="mb-8 space-y-2">
              <p className="heading-accent text-xs text-slate-400">LOGIN</p>
              <h2 className="text-2xl font-semibold text-white">Enter the dashboard</h2>
              <p className="text-sm text-slate-400">Use the provided demo credentials to continue.</p>
            </div>

            <form className="space-y-4" onSubmit={handleSubmit}>
              <div className="space-y-2">
                <label htmlFor="username" className="text-sm font-medium text-slate-300">
                  Username
                </label>
                <input
                  id="username"
                  className="soft-input"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  autoComplete="username"
                  spellCheck={false}
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="password" className="text-sm font-medium text-slate-300">
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  className="soft-input"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="current-password"
                />
              </div>

              {error ? (
                <p className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
                  {error}
                </p>
              ) : null}

              <button className="primary-button w-full" type="submit" disabled={loading}>
                {loading ? "Signing in..." : "Continue"}
              </button>
            </form>

            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              {demoUsers.map((user) => (
                <div key={user.username} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-sm font-semibold text-white">{user.label}</p>
                  <p className="mt-1 font-mono text-xs uppercase tracking-[0.2em] text-slate-400">
                    {user.username} / {user.password}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
