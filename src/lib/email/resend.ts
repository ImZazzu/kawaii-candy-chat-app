import { loadLocalEnvOverrides } from "@/lib/load-env";
import { Resend } from "resend";

let resendClient: Resend | null = null;

export function getResendApiKey(): string | null {
  loadLocalEnvOverrides();
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey || apiKey === "re_xxxxxxxxx") {
    return null;
  }
  return apiKey;
}

export function getResendClient(): Resend | null {
  const apiKey = getResendApiKey();
  if (!apiKey) {
    return null;
  }
  if (!resendClient) {
    resendClient = new Resend(apiKey);
  }
  return resendClient;
}

export function getEmailFrom(): string {
  loadLocalEnvOverrides();
  return process.env.EMAIL_FROM?.trim() ?? "onboarding@resend.dev";
}
