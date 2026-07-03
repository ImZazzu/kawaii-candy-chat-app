import { redirect } from "next/navigation";
import { personaEditPath } from "@kawaii/core/navigation/paths";

export default async function SettingsEditPersonaRedirect({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  redirect(personaEditPath(id));
}
