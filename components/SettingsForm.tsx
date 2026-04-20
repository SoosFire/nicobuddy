"use client";

import { useState, useTransition } from "react";
import { saveSettings } from "@/app/actions";
import type { Settings } from "@/lib/types";

export function SettingsForm({ initial }: { initial: Settings }) {
  const [state, setState] = useState<Settings>(initial);
  const [pending, startTransition] = useTransition();
  const [savedAt, setSavedAt] = useState<number | null>(null);

  function update<K extends keyof Settings>(key: K, value: Settings[K]) {
    const next = { ...state, [key]: value };
    setState(next);
    startTransition(async () => {
      await saveSettings({ [key]: value } as Partial<Settings>);
      setSavedAt(Date.now());
    });
  }

  const timeStr = `${String(state.notificationHour).padStart(2, "0")}:${String(state.notificationMinute).padStart(2, "0")}`;

  return (
    <div className="p-4 space-y-4">
      <Section title="Bruger" icon="👤">
        <FieldRow label="Navn">
          <input
            type="text"
            value={state.userName}
            onChange={(e) => update("userName", e.target.value)}
            className="bg-transparent outline-none text-right"
          />
        </FieldRow>
      </Section>

      <Section title="Påmindelse" icon="🔔">
        <FieldRow label="Tidspunkt">
          <input
            type="time"
            value={timeStr}
            onChange={(e) => {
              const [h, m] = e.target.value.split(":").map(Number);
              update("notificationHour", h ?? 21);
              setState((s) => ({ ...s, notificationMinute: m ?? 0 }));
              startTransition(async () => {
                await saveSettings({ notificationHour: h, notificationMinute: m });
                setSavedAt(Date.now());
              });
            }}
            className="bg-transparent outline-none num"
          />
        </FieldRow>
        <p className="text-xs px-3 pb-3" style={{ color: "var(--color-text-muted)" }}>
          Web har ikke native notifikationer på iOS Safari. Værdien gemmes men bruges ikke lige nu — kommer i Fase 2 via email eller web-push.
        </p>
      </Section>

      <Section title="Default nikotin-værdier" icon="🍃">
        <FieldRow label="Snus mg/stk">
          <input
            type="number"
            inputMode="decimal"
            step="0.5"
            value={state.defaultSnusMg}
            onChange={(e) => update("defaultSnusMg", Number(e.target.value))}
            className="bg-transparent outline-none text-right num w-20"
          />
        </FieldRow>
        <FieldRow label="Gummy mg/stk">
          <input
            type="number"
            inputMode="decimal"
            step="0.5"
            value={state.defaultGumMg}
            onChange={(e) => update("defaultGumMg", Number(e.target.value))}
            className="bg-transparent outline-none text-right num w-20"
          />
        </FieldRow>
      </Section>

      <Section title="Session" icon="🔑">
        <a
          href="/api/logout"
          className="block text-center py-3 text-sm font-semibold text-red-400"
        >
          Log ud
        </a>
      </Section>

      <div
        className="text-center text-xs h-5"
        style={{ color: "var(--color-text-muted)" }}
      >
        {pending ? "Gemmer…" : savedAt ? "Gemt ✓" : ""}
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
  icon: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div
        className="flex items-center gap-2 px-3 pb-2 text-xs font-semibold uppercase tracking-wider"
        style={{ color: "var(--color-text-muted)" }}
      >
        <span aria-hidden>{icon}</span>
        {title}
      </div>
      <div className="card">{children}</div>
    </div>
  );
}

function FieldRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className="flex items-center justify-between py-3 px-1 first:pt-0 last:pb-0"
      style={{ borderBottom: "1px solid var(--color-border)" }}
    >
      <span className="text-sm">{label}</span>
      {children}
    </div>
  );
}
