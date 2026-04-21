import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import "./globals.css";
import { TabBar } from "@/components/TabBar";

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
  themeColor: "#242430",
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
