import { LoginForm } from "@/components/LoginForm";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  const safeNext = next && next.startsWith("/") ? next : "/";
  return (
    <div className="min-h-dvh flex items-center justify-center p-4">
      <LoginForm next={safeNext} />
    </div>
  );
}
