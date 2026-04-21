"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, Home, Settings as SettingsIcon } from "lucide-react";

const TABS = [
  { href: "/", label: "I dag", icon: Home },
  { href: "/history", label: "Historik", icon: CalendarDays },
  { href: "/settings", label: "Indstillinger", icon: SettingsIcon },
] as const;

export function TabBar() {
  const pathname = usePathname();
  return (
    <nav
      className="sticky bottom-0 w-full pb-safe pt-1.5 px-2 backdrop-blur-xl z-40 border-t border-[var(--color-border)]"
      style={{
        background: "color-mix(in oklch, var(--color-bg) 85%, transparent)",
      }}
    >
      <div className="max-w-xl mx-auto grid grid-cols-3">
        {TABS.map(({ href, label, icon: Icon }) => {
          const active =
            href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className="flex flex-col items-center gap-0.5 py-1.5 rounded-lg"
              style={{
                color: active
                  ? "var(--color-fg)"
                  : "var(--color-fg-dim)",
              }}
            >
              <Icon size={20} strokeWidth={active ? 2.25 : 1.8} />
              <span className="text-[10px] font-medium">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
