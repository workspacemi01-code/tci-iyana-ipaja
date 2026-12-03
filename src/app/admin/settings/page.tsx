import { SettingsForm } from "@/components/admin/settings-form";
import { getSettings } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function Page() {
  const settings = await getSettings();
  return <SettingsForm initial={settings} />;
}
