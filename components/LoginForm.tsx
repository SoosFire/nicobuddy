"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function LoginForm({ next }: { next: string }) {
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        setError("Forkert password");
        setLoading(false);
        return;
      }
      router.replace(next || "/");
      router.refresh();
    } catch {
      setError("Kunne ikke logge ind");
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={submit}
      className="w-full max-w-sm card p-6 flex flex-col gap-4"
    >
      <div className="text-center">
        <div
          className="w-14 h-14 mx-auto rounded-2xl flex items-center justify-center text-white text-2xl mb-3"
          style={{
            background:
              "linear-gradient(135deg, var(--color-checkin), color-mix(in oklch, var(--color-checkin) 55%, black))",
          }}
        >
          🍃
        </div>
        <h1 className="text-lg font-semibold">NicoBuddy</h1>
        <p className="text-xs" style={{ color: "var(--color-text-muted)" }}>
          Indtast adgangskode
        </p>
      </div>

      <input
        type="password"
        autoFocus
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        className="h-12 px-4 rounded-xl bg-transparent outline-none"
        style={{
          background: "var(--color-surface-3)",
        }}
      />

      {error && (
        <div className="text-sm text-red-400 text-center">{error}</div>
      )}

      <button
        type="submit"
        disabled={loading || !password}
        className="h-12 rounded-xl font-semibold text-white disabled:opacity-50"
        style={{ background: "var(--color-checkin)" }}
      >
        {loading ? "Tjekker…" : "Log ind"}
      </button>
    </form>
  );
}
