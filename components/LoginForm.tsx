"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Leaf, Loader2 } from "lucide-react";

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
      className="w-full max-w-sm bg-[var(--color-bg-elev)] border border-[var(--color-border)] rounded-2xl p-6 flex flex-col gap-4"
    >
      <div className="flex flex-col items-center">
        <div className="w-12 h-12 rounded-xl bg-[var(--color-accent-soft)] text-[var(--color-accent)] flex items-center justify-center mb-3">
          <Leaf size={20} />
        </div>
        <h1 className="text-lg font-semibold">NicoBuddy</h1>
        <p className="text-xs text-[var(--color-fg-muted)] mt-0.5">
          Indtast adgangskode
        </p>
      </div>

      <input
        type="password"
        autoFocus
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        className="h-12 px-4 rounded-xl bg-[var(--color-bg-3)] outline-none focus:ring-2 focus:ring-[var(--color-accent)] ring-offset-0"
      />

      {error && (
        <div className="text-sm text-[var(--color-danger)] text-center">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={loading || !password}
        className="h-12 rounded-xl font-medium text-white bg-[var(--color-accent)] disabled:opacity-40 flex items-center justify-center gap-2"
      >
        {loading && <Loader2 size={16} className="animate-spin" />}
        {loading ? "Tjekker…" : "Log ind"}
      </button>
    </form>
  );
}
