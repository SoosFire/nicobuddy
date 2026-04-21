"use client";

import { useState, useTransition } from "react";
import { Bell, Check, Key, Leaf, Loader2, LogOut, User } from "lucide-react";
import { saveSettings } from "@/app/actions";
import type { Settings } from "@/lib/types";

type Saving = "idle" | "saving" | "saved";

export function SettingsForm({ initial }: { initial: Settings }) {
  const [state, setState] = useState<Settings>(initial);
  const [, startTransition] = useTransition();
  const [saving, setSaving] = useState<Saving>("idle");

  function update<K extends keyof Settings>(key: K, value: Settings[K]) {
    setState((s) => ({ ...s, [key]: value }));
    setSaving("saving");
    startTransition(async () => {
      await saveSettings({ [key]: value } as Partial<Settings>);
      setSaving("saved");
      setTimeout(() => setSaving("idle"), 1000);
    });
  }

  const timeStr = `${String(state.notificationHour).padStart(2, "0")}:${String(state.notificationMinute).padStart(2, "0")}`;

  return (
    <div className="p-4 space-y-4">
      <Section title="Bruger" icon={<User size={14} />}>
        <Row label="Navn">
          <input
            type="text"
            value={state.userName}
            onChange={(e) => update("userName", e.target.value)}
            className="bg-transparent outline-none text-right font-medium"
          />
        </Row>
      </Section>

      <Section title="Default nikotin" icon={<Leaf size={14} />}>
        <Row label="Snus mg/stk">
          <input
            type="text"
            inputMode="decimal"
            value={state.defaultSnusMg}
            onChange={(e) => {
              const v = Number(e.target.value.replace(",", "."));
              if (Number.isFinite(v)) update("defaultSnusMg", v);
            }}
            className="bg-transparent outline-none text-right font-medium num w-20"
          />
        </Row>
        <Row label="Gummy mg/stk">
          <input
            type="text"
            inputMode="decimal"
            value={state.defaultGumMg}
            onChange={(e) => {
              const v = Number(e.target.value.replace(",", "."));
              if (Number.isFinite(v)) update("defaultGumMg", v);
            }}
            className="bg-transparent outline-none text-right font-medium num w-20"
          />
        </Row>
      </Section>

      <Section title="Påmindelse" icon={<Bell size={14} />}>
        <Row label="Tidspunkt">
          <input
            type="time"
            value={timeStr}
            onChange={(e) => {
              const [h, m] = e.target.value.split(":").map(Number);
              setState((s) => ({
                ...s,
                notificationHour: h ?? 21,
                notificationMinute: m ?? 0,
              }));
              setSaving("saving");
              startTransition(async () => {
                await saveSettings({
                  notificationHour: h,
                  notificationMinute: m,
                });
                setSaving("saved");
                setTimeout(() => setSaving("idle"), 1000);
              });
            }}
            className="bg-transparent outline-none font-medium num"
          />
        </Row>
        <p className="text-xs text-[var(--color-fg-dim)] px-0.5 pt-2">
          Påmindelser virker ikke på iOS Safari web. Værdien gemmes men bruges ikke lige nu.
        </p>
      </Section>

      <Section title="Session" icon={<Key size={14} />}>
        <a
          href="/api/logout"
          className="flex items-center gap-2 text-sm font-medium text-[var(--color-danger)] py-1"
        >
          <LogOut size={14} />
          Log ud
        </a>
      </Section>

      <div className="h-5 flex items-center justify-center text-xs text-[var(--color-fg-muted)]">
        {saving === "saving" && (
          <span className="inline-flex items-center gap-1">
            <Loader2 size={11} className="animate-spin" /> Gemmer
          </span>
        )}
        {saving === "saved" && (
          <span className="inline-flex items-center gap-1 text-[var(--color-success)]">
            <Check size={11} /> Gemt
          </span>
        )}
      </div>
    </div>
  );
}

function Section({
  title,
  icon,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="flex items-center gap-1.5 px-1 pb-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-fg-muted)]">
        {icon}
        {title}
      </div>
      <div className="bg-[var(--color-bg-elev)] border border-[var(--color-border)] rounded-2xl px-4">
        {children}
      </div>
    </div>
  );
}

function Row({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-[var(--color-border)] last:border-0">
      <span className="text-sm text-[var(--color-fg-muted)]">{label}</span>
      {children}
    </div>
  );
}
