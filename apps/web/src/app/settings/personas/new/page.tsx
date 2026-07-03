import { redirect } from "next/navigation";
import { personaNewPath } from "@kawaii/core/navigation/paths";

export default function SettingsNewPersonaRedirect() {
  redirect(personaNewPath());
}
