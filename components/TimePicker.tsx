"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, X } from "lucide-react";

export function TimePicker({
  title,
  value,
  dateYmd,
  onCancel,
  onSave,
}: {
  title: string;
  value?: string | null;
  dateYmd: string;
  onCancel: () => void;
  onSave: (iso: string) => void;
}) {
  const initial = value ? new Date(value) : new Date();
  const [h, setH] = useState<number>(initial.getHours());
  const [m, setM] = useState<number>(initial.getMinutes());

  function save() {
    const d = new Date(dateYmd + "T00:00:00");
    d.setHours(h, m, 0, 0);
    onSave(d.toISOString());
  }

  function setNow() {
    const d = new Date();
    setH(d.getHours());
    setM(d.getMinutes());
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm"
      onClick={onCancel}
    >
      <div
        className="w-full sm:max-w-xs bg-[var(--color-bg-elev)] rounded-t-2xl sm:rounded-2xl p-5 pb-safe border-t sm:border border-[var(--color-border)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center mb-5">
          <h2 className="text-base font-semibold">{title}</h2>
          <button
            type="button"
            onClick={onCancel}
            className="ml-auto w-8 h-8 rounded-full bg-[var(--color-bg-3)] flex items-center justify-center text-[var(--color-fg-muted)]"
            aria-label="Luk"
          >
            <X size={16} />
          </button>
        </div>

        <div className="flex items-center justify-center gap-3 mb-5">
          <Wheel value={h} setValue={setH} max={23} label="Time" />
          <span className="display text-4xl text-[var(--color-fg-dim)] pb-6">:</span>
          <Wheel value={m} setValue={setM} max={59} label="Minut" />
        </div>

        <button
          type="button"
          onClick={setNow}
          className="w-full mb-2 h-9 rounded-lg text-xs font-semibold text-[var(--color-fg-muted)] hover:text-[var(--color-fg)] hover:bg-[var(--color-bg-3)]"
        >
          Sæt til nu
        </button>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 h-12 rounded-xl font-medium text-[var(--color-fg)] bg-[var(--color-bg-3)]"
          >
            Annullér
          </button>
          <button
            type="button"
            onClick={save}
            className="flex-1 h-12 rounded-xl font-medium text-[var(--color-bg)] bg-[var(--color-fg)]"
          >
            Gem
          </button>
        </div>
      </div>
    </div>
  );
}

function Wheel({
  value,
  setValue,
  max,
  label,
}: {
  value: number;
  setValue: (v: number) => void;
  max: number;
  label: string;
}) {
  const count = max + 1;
  function inc() {
    setValue((value + 1) % count);
  }
  function dec() {
    setValue((value - 1 + count) % count);
  }
  return (
    <div className="flex flex-col items-center select-none">
      <button
        type="button"
        onClick={inc}
        aria-label={`Øg ${label}`}
        className="w-12 h-8 flex items-center justify-center text-[var(--color-fg-muted)] hover:text-[var(--color-fg)] rounded-lg"
      >
        <ChevronUp size={18} />
      </button>
      <input
        type="text"
        inputMode="numeric"
        value={String(value).padStart(2, "0")}
        onChange={(e) => {
          const raw = e.target.value.replace(/\D/g, "").slice(-2);
          if (raw === "") {
            setValue(0);
            return;
          }
          const n = Number(raw);
          if (Number.isFinite(n)) setValue(Math.max(0, Math.min(max, n)));
        }}
        onFocus={(e) => e.target.select()}
        className="display num text-4xl w-16 h-14 text-center bg-[var(--color-bg-3)] rounded-xl outline-none border border-transparent focus:border-[var(--color-accent)]"
      />
      <button
        type="button"
        onClick={dec}
        aria-label={`Sænk ${label}`}
        className="w-12 h-8 flex items-center justify-center text-[var(--color-fg-muted)] hover:text-[var(--color-fg)] rounded-lg"
      >
        <ChevronDown size={18} />
      </button>
      <span className="text-[10px] font-medium uppercase tracking-[0.08em] text-[var(--color-fg-dim)] mt-0.5">
        {label}
      </span>
    </div>
  );
}
