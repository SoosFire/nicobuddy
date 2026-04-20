import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import "./globals.css";

export const metadata: Metadata = {
  title: "NicoBuddy",
  description: "Personlig vane-tracker",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    title: "NicoBuddy",
    statusBarStyle: "black-translucent",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0b0b10",
};

async function checkAuth(): Promise<boolean> {
  const secret = process.env.SESSION_SECRET;
  if (!secret) return false;
  const jar = await cookies();
  const token = jar.get("nb_session")?.value;
  if (!token) return false;
  try {
    await jwtVerify(token, new TextEncoder().encode(secret));
    return true;
  } catch {
    return false;
  }
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const authed = await checkAuth();

  return (
    <html lang="da">
      <body>
        <div className="min-h-dvh flex flex-col">
          <main className="flex-1 pt-safe">{children}</main>
          {authed && <TabBar />}
        </div>
      </body>
    </html>
  );
}

function TabBar() {
  return (
    <nav
      className="sticky bottom-0 w-full pb-safe pt-2 px-2 backdrop-blur-xl z-40"
      style={{
        background: "color-mix(in oklch, var(--color-surface) 85%, transparent)",
        borderTop: "1px solid var(--color-border)",
      }}
    >
      <div className="max-w-xl mx-auto grid grid-cols-3 gap-1">
        <TabLink href="/" icon="📋" label="I dag" />
        <TabLink href="/history" icon="📅" label="Historik" />
        <TabLink href="/settings" icon="⚙️" label="Indstillinger" />
      </div>
    </nav>
  );
}

function TabLink({
  href,
  icon,
  label,
}: {
  href: "/" | "/history" | "/settings";
  icon: string;
  label: string;
}) {
  return (
    <Link
      href={href}
      className="flex flex-col items-center py-1 text-xs font-medium rounded-xl"
      style={{ color: "var(--color-text-muted)" }}
    >
      <span className="text-xl" aria-hidden>
        {icon}
      </span>
      {label}
    </Link>
  );
}
