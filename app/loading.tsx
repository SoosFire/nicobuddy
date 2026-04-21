import { Loader2 } from "lucide-react";

export default function Loading() {
  return (
    <div className="min-h-[60dvh] flex items-center justify-center text-[var(--color-fg-dim)]">
      <Loader2 size={20} className="animate-spin" />
    </div>
  );
}
