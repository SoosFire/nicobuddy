import { SettingsForm } from "@/components/SettingsForm";
import { getSettings } from "@/lib/firestore";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const settings = await getSettings();
  return (
    <div className="pb-6">
      <header className="px-4 pt-3 pb-3">
        <h1 className="text-lg font-semibold">Indstillinger</h1>
      </header>
      <SettingsForm initial={settings} />
    </div>
  );
}
