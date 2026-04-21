"use client";

import { useState } from "react";
import { Loader2, Minus, Plus, Trash2, X } from "lucide-react";
import {
  NICOTINE_DISPLAY,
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
  onSaved: (entry: NicotineEntry, isNew: boolean) => void;
  onDeleted: (id: string) => void;
}) {
  const isEditing = !!existing;
  const [type, setType] = useState<NicotineType>(existing?.type ?? "snus");
  const [mgPerUnit, setMgPerUnit] = useState<string>(
    existing ? String(existing.mgPerUnit) : String(settings.defaultSnusMg),
  );
  const [quantity, setQuantity] = useState<number>(existing?.quantity ?? 1);
  const [saving, setSaving] = useState(false);

  function pickType(t: NicotineType) {
    setType(t);
    if (!existing) {
      if (t === "snus") setMgPerUnit(String(settings.defaultSnusMg));
      else if (t === "gum") setMgPerUnit(String(settings.defaultGumMg));
    }
  }

  async function save() {
    setSaving(true);
    const mg = Number(mgPerUnit);
    if (!Number.isFinite(mg) || mg <= 0) {
      setSaving(false);
      return;
    }
    const payload = { type, mgPerUnit: mg, quantity };
    try {
      if (existing) {
        await updateEntry(date, existing.id, payload);
        onSaved({ ...existing, ...payload }, false);
      } else {
        const id = crypto.randomUUID();
        const timestamp = new Date().toISOString();
        await addEntry(date, { id, timestamp, ...payload });
        onSaved({ id, timestamp, ...payload }, true);
      }
      onClose();
    } catch {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!existing) return;
    setSaving(true);
    try {
      await deleteEntry(date, existing.id);
      onDeleted(existing.id);
      onClose();
    } catch {
      setSaving(false);
    }
  }

  const total = (Number(mgPerUnit) || 0) * quantity;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md bg-[var(--color-bg-elev)] rounded-t-2xl sm:rounded-2xl p-5 pb-safe border-t sm:border border-[var(--color-border)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center mb-5">
          <h2 className="text-base font-semibold">
            {isEditing ? "Rediger nikotin" : "Ny nikotin"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="ml-auto w-8 h-8 rounded-full bg-[var(--color-bg-3)] flex items-center justify-center text-[var(--color-fg-muted)]"
            aria-label="Luk"
          >
            <X size={16} />
          </button>
        </div>

        {/* Total */}
        <div className="text-center mb-5">
          <div className="text-[11px] uppercase font-semibold tracking-[0.08em] text-[var(--color-fg-muted)]">
            I alt
          </div>
          <div className="flex items-baseline justify-center gap-1 mt-1">
            <span className="display num text-5xl">{total.toFixed(1)}</span>
            <span className="text-lg text-[var(--color-fg-muted)]">mg</span>
          </div>
        </div>

        {/* Type */}
        <div className="grid grid-cols-3 gap-2 mb-4">
          {NICOTINE_TYPES.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => pickType(t)}
              className={`h-11 rounded-xl text-sm font-medium transition-colors ${
                type === t
                  ? "bg-[var(--color-fg)] text-[var(--color-bg)]"
                  : "bg-[var(--color-bg-3)] text-[var(--color-fg-muted)] hover:text-[var(--color-fg)]"
              }`}
            >
              {NICOTINE_DISPLAY[t]}
            </button>
          ))}
        </div>

        {/* Values */}
        <div className="grid grid-cols-2 gap-2 mb-5">
          <div className="bg-[var(--color-bg-3)] rounded-xl p-3">
            <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-fg-muted)]">
              Mg per stk
            </div>
            <input
              type="text"
              inputMode="decimal"
              value={mgPerUnit}
              onChange={(e) =>
                setMgPerUnit(e.target.value.replace(/[^0-9.,]/g, "").replace(",", "."))
              }
              className="bg-transparent w-full display num outline-none mt-1"
              style={{ fontSize: "1.5rem" }}
            />
          </div>
          <div className="bg-[var(--color-bg-3)] rounded-xl p-3">
            <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-fg-muted)]">
              Antal
            </div>
            <div className="flex items-center gap-2 mt-1">
              <button
                type="button"
                onClick={() => quantity > 1 && setQuantity(quantity - 1)}
                className="w-8 h-8 rounded-full bg-[var(--color-bg-elev)] text-[var(--color-fg-muted)] flex items-center justify-center"
                aria-label="Minus"
              >
                <Minus size={14} />
              </button>
              <span className="display num flex-1 text-center" style={{ fontSize: "1.5rem" }}>
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => quantity < 99 && setQuantity(quantity + 1)}
                className="w-8 h-8 rounded-full bg-[var(--color-bg-elev)] text-[var(--color-fg-muted)] flex items-center justify-center"
                aria-label="Plus"
              >
                <Plus size={14} />
              </button>
            </div>
          </div>
        </div>

        <div className="flex gap-2">
          {isEditing && (
            <button
              type="button"
              onClick={handleDelete}
              disabled={saving}
              className="h-12 px-4 rounded-xl font-medium text-[var(--color-danger)] bg-[color-mix(in_oklch,var(--color-danger)_12%,transparent)] disabled:opacity-50 flex items-center gap-2"
            >
              <Trash2 size={16} />
              Slet
            </button>
          )}
          <button
            type="button"
            onClick={save}
            disabled={saving || !mgPerUnit || Number(mgPerUnit) <= 0}
            className="flex-1 h-12 rounded-xl font-medium text-[var(--color-bg)] bg-[var(--color-fg)] disabled:opacity-40 flex items-center justify-center gap-2"
          >
            {saving && <Loader2 size={16} className="animate-spin" />}
            Gem
          </button>
        </div>
      </div>
    </div>
  );
}
