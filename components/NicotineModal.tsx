"use client";

import { useState } from "react";
import {
  NICOTINE_DISPLAY,
  NICOTINE_ICON,
  NICOTINE_TYPES,
  type NicotineEntry,
  type NicotineType,
  type Settings,
} from "@/lib/types";
import { addEntry, deleteEntry, updateEntry } from "@/app/actions";

export function NicotineModal({
  date,
  existing,
  settings,
  onClose,
  onSaved,
  onDeleted,
}: {
  date: string;
  existing?: NicotineEntry;
  settings: Settings;
  onClose: () => void;
  onSaved: (entry: NicotineEntry) => void;
  onDeleted: (id: string) => void;
}) {
  const isEditing = !!existing;
  const [type, setType] = useState<NicotineType>(existing?.type ?? "snus");
  const [mgPerUnit, setMgPerUnit] = useState<number>(
    existing?.mgPerUnit ??
      (type === "snus" ? settings.defaultSnusMg : settings.defaultGumMg),
  );
  const [quantity, setQuantity] = useState<number>(existing?.quantity ?? 1);
  const [saving, setSaving] = useState(false);

  function pickType(t: NicotineType) {
    setType(t);
    if (!existing) {
      if (t === "snus") setMgPerUnit(settings.defaultSnusMg);
      else if (t === "gum") setMgPerUnit(settings.defaultGumMg);
    }
  }

  async function save() {
    setSaving(true);
    const payload = { type, mgPerUnit, quantity };
    if (existing) {
      await updateEntry(date, existing.id, payload);
      onSaved({ ...existing, ...payload });
    } else {
      const newEntry: NicotineEntry = {
        id: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
        ...payload,
      };
      await addEntry(date, payload);
      onSaved(newEntry);
    }
    onClose();
  }

  async function handleDelete() {
    if (!existing) return;
    setSaving(true);
    await deleteEntry(date, existing.id);
    onDeleted(existing.id);
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center"
      style={{ background: "rgba(0,0,0,0.55)" }}
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl p-5 pb-safe"
        style={{ background: "var(--color-surface)" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center mb-4">
          <h2 className="text-lg font-semibold">
            {isEditing ? "Rediger" : "Ny nikotin"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="ml-auto w-8 h-8 rounded-full"
            style={{ background: "var(--color-surface-3)" }}
            aria-label="Luk"
          >
            ×
          </button>
        </div>

        {/* Total */}
        <div
          className="rounded-2xl p-4 text-center mb-4"
          style={{
            background:
              "linear-gradient(135deg, color-mix(in oklch, var(--color-nicotine) 25%, transparent), color-mix(in oklch, var(--color-nicotine) 6%, transparent))",
          }}
        >
          <div className="text-xs uppercase font-semibold tracking-wider" style={{ color: "var(--color-text-muted)" }}>
            I alt
          </div>
          <div className="flex items-baseline justify-center gap-1 mt-1">
            <span
              className="rounded-display num"
              style={{ fontSize: "3rem", color: "var(--color-nicotine)", lineHeight: 1 }}
            >
              {(mgPerUnit * quantity).toFixed(1)}
            </span>
            <span className="text-lg font-semibold" style={{ color: "var(--color-text-muted)" }}>
              mg
            </span>
          </div>
        </div>

        {/* Type grid */}
        <div className="mb-3 text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--color-text-muted)" }}>
          Type
        </div>
        <div className="grid grid-cols-3 gap-2 mb-4">
          {NICOTINE_TYPES.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => pickType(t)}
              className="rounded-xl py-3 flex flex-col items-center gap-1 text-sm font-semibold"
              style={{
                background:
                  type === t ? "var(--color-nicotine)" : "var(--color-surface-3)",
                color: type === t ? "white" : "var(--color-text)",
              }}
            >
              <span aria-hidden className="text-lg">
                {NICOTINE_ICON[t]}
              </span>
              {NICOTINE_DISPLAY[t]}
            </button>
          ))}
        </div>

        {/* Values */}
        <div className="grid grid-cols-2 gap-2 mb-4">
          <div className="tile p-3">
            <div className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--color-text-muted)" }}>
              Mg per stk
            </div>
            <input
              type="number"
              inputMode="decimal"
              step="0.5"
              value={mgPerUnit}
              onChange={(e) => setMgPerUnit(Number(e.target.value))}
              className="bg-transparent w-full rounded-display num outline-none mt-1"
              style={{ fontSize: "1.75rem", fontWeight: 700, color: "var(--color-nicotine)" }}
            />
          </div>
          <div className="tile p-3">
            <div className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--color-text-muted)" }}>
              Antal
            </div>
            <div className="flex items-center gap-2 mt-1">
              <button
                type="button"
                onClick={() => quantity > 1 && setQuantity(quantity - 1)}
                className="w-8 h-8 rounded-full"
                style={{ color: "var(--color-nicotine)" }}
              >
                −
              </button>
              <span
                className="rounded-display num flex-1 text-center"
                style={{ fontSize: "1.75rem", fontWeight: 700, color: "var(--color-nicotine)" }}
              >
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => quantity < 99 && setQuantity(quantity + 1)}
                className="w-8 h-8 rounded-full"
                style={{ color: "var(--color-nicotine)" }}
              >
                +
              </button>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          {isEditing && (
            <button
              type="button"
              onClick={handleDelete}
              disabled={saving}
              className="flex-1 h-12 rounded-xl font-semibold text-red-400"
              style={{ background: "color-mix(in oklch, oklch(0.65 0.22 25) 18%, transparent)" }}
            >
              Slet
            </button>
          )}
          <button
            type="button"
            onClick={save}
            disabled={saving || mgPerUnit <= 0}
            className="flex-1 h-12 rounded-xl font-semibold text-white disabled:opacity-50"
            style={{ background: "var(--color-nicotine)" }}
          >
            {saving ? "Gemmer…" : "Gem"}
          </button>
        </div>
      </div>
    </div>
  );
}
