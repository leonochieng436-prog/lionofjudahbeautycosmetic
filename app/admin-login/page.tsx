"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [needsSetup, setNeedsSetup] = useState(false);
  const [setupAvailable, setSetupAvailable] = useState(false);
  const [checkingSetup, setCheckingSetup] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/bootstrap", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Unable to check owner setup status");
        return response.json() as Promise<{ setupAvailable: boolean }>;
      })
      .then((data) => {
        if (active) setSetupAvailable(data.setupAvailable);
      })
      .catch((statusError: unknown) => {
        console.error("Unable to check administrator setup status", statusError);
      })
      .finally(() => {
        if (active) setCheckingSetup(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const endpoint = needsSetup ? "/api/admin/bootstrap" : "/api/admin/auth/login";
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          needsSetup
            ? { name: name.trim(), email: email.trim(), password }
            : { email: email.trim(), password }
        ),
      });
      const responseText = await response.text();
      let data: { error?: string } = {};
      if (responseText) {
        try {
          data = JSON.parse(responseText) as { error?: string };
        } catch {
          throw new Error("The server returned an invalid response. Please try again.");
        }
      }
      if (!response.ok) {
        throw new Error(data.error || "Unable to sign in. Please try again.");
      }
      if (needsSetup) {
        const login = await fetch("/api/admin/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });
        if (!login.ok) {
          throw new Error("Administrator created, but automatic login failed. Sign in with your new account.");
        }
      }
      router.replace("/admin");
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Unable to sign in. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#071A2F] px-4 py-6 sm:px-6 lg:px-8">
      <div aria-hidden="true" className="pointer-events-none absolute -left-40 -top-40 h-96 w-96 rounded-full bg-brand-blue/20 blur-3xl" />
      <div className="relative grid w-full max-w-6xl overflow-hidden bg-white shadow-2xl lg:min-h-[680px] lg:grid-cols-[1fr_0.9fr]">
        <aside
          className="relative hidden min-h-[680px] flex-col justify-between overflow-hidden bg-cover bg-center p-12 text-white lg:flex"
          style={{
            backgroundImage:
              'linear-gradient(180deg, rgba(7, 26, 47, 0.3) 0%, rgba(7, 26, 47, 0.92) 100%), url("/images/hero1.jpeg")',
          }}
        >
          <div className="relative z-10">
            <p className="font-display text-xl font-bold tracking-wide">
              LION <span className="text-brand-blue">OF JUDAH</span>
            </p>
            <p className="mt-1 text-[9px] font-medium uppercase tracking-[0.35em] text-white/70">
              Beauty &amp; Cosmetics
            </p>
          </div>
          <div className="relative z-10 max-w-md">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.24em] text-brand-blue">
              Administration portal
            </p>
            <h2 className="font-display text-4xl font-semibold leading-tight xl:text-5xl">
              Beauty, curated with care.
            </h2>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/75">
              Manage your products, orders, and the details that keep your store running smoothly.
            </p>
            <div className="mt-8 flex items-center gap-3 text-xs font-medium text-white/70">
              <span className="h-px w-9 bg-brand-blue" />
              Lion of Judah Beauty &amp; Cosmetics
            </div>
          </div>
        </aside>

        <section className="flex items-center justify-center px-6 py-10 sm:px-12 lg:px-14">
          <div className="w-full max-w-md">
            <div className="mb-10 lg:hidden">
              <p className="font-display text-xl font-bold tracking-wide text-ink">
                LION <span className="text-brand-blue">OF JUDAH</span>
              </p>
              <p className="mt-1 text-[9px] font-medium uppercase tracking-[0.35em] text-muted">
                Beauty &amp; Cosmetics
              </p>
            </div>

            <div className="mb-8">
              <div className="mb-6 flex h-12 w-12 items-center justify-center border border-brand-blue/20 bg-brand-light/50 text-brand-blue">
                <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                  <path d="M12 3 19 6v5c0 4.5-2.8 8-7 10-4.2-2-7-5.5-7-10V6l7-3Z" />
                  <path d="m9 12 2 2 4-4" />
                </svg>
              </div>
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-brand-blue">
                Secure administration
              </p>
              <h1 className="mt-2 font-display text-3xl font-semibold text-ink sm:text-4xl">
                {needsSetup ? "Create owner account" : "Welcome back"}
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                {needsSetup
                  ? "Set up the owner account to access your store dashboard."
                  : "Sign in with your administrator account to continue."}
              </p>
            </div>

            <form onSubmit={submit} className="space-y-5">
              {needsSetup && (
                <label className="block text-sm font-semibold text-ink">
                  Full name
                  <input
                    className="mt-2 w-full border border-line/30 px-4 py-3 text-sm font-normal outline-none transition focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/15"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    autoComplete="name"
                    required
                  />
                </label>
              )}
              <label className="block text-sm font-semibold text-ink">
                Email address
                <input
                  className="mt-2 w-full border border-line/30 px-4 py-3 text-sm font-normal outline-none transition focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/15"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  autoComplete="email"
                  autoCapitalize="none"
                  required
                />
              </label>
              <label className="block text-sm font-semibold text-ink">
                Password
                <span className="relative mt-2 block">
                  <input
                    className="w-full border border-line/30 px-4 py-3 pr-16 text-sm font-normal outline-none transition focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/15"
                    type={showPassword ? "text" : "password"}
                    aria-label="Password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    autoComplete={needsSetup ? "new-password" : "current-password"}
                    minLength={needsSetup ? 12 : 1}
                    required
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                    onClick={() => setShowPassword((visible) => !visible)}
                    className="absolute inset-y-0 right-3 text-xs font-semibold text-muted transition hover:text-brand-blue"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </span>
                {needsSetup && <span className="mt-2 block text-xs font-normal text-muted">Use at least 12 characters.</span>}
              </label>

              {error && (
                <p id="login-error" role="alert" className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </p>
              )}

              <button
                className="btn-primary w-full py-4 disabled:cursor-not-allowed disabled:opacity-60"
                disabled={loading}
                type="submit"
              >
                {loading ? "Please wait..." : needsSetup ? "Create owner account" : "Sign in to dashboard"}
              </button>
            </form>

            {setupAvailable && (
              <button
                type="button"
                className="mt-6 w-full text-center text-xs font-semibold uppercase tracking-wider text-muted transition hover:text-brand-blue disabled:opacity-50"
                disabled={loading || checkingSetup}
                onClick={() => {
                  setError("");
                  setNeedsSetup((value) => !value);
                }}
              >
                {needsSetup ? "Already have an account? Sign in" : "First-time owner setup"}
              </button>
            )}

            <p className="mt-10 border-t border-line/10 pt-5 text-center text-[11px] text-muted">
              Authorized administrators only
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
