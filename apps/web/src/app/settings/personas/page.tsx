import { redirect } from "next/navigation";
import { PERSONAS_HOME } from "@kawaii/core/navigation/paths";

export default function SettingsPersonasRedirect() {
  redirect(PERSONAS_HOME);
}
