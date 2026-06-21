import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { SettingsShell } from "@/components/settings/settings-shell";

export default async function SettingsLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  return <SettingsShell>{children}</SettingsShell>;
}
