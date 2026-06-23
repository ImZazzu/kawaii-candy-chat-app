import { getEmailFrom, getResendApiKey, getResendClient } from "./resend";

export interface SendEmailInput {
  to: string;
  subject: string;
  html: string;
}

export interface SendEmailResult {
  sent: boolean;
  messageId?: string;
  error?: string;
}

function formatResendError(error: { message: string; statusCode?: number | null; name?: string }): string {
  const parts = [error.message];
  if (error.statusCode) parts.push(`(HTTP ${error.statusCode})`);
  if (error.name) parts.push(`[${error.name}]`);

  if (error.statusCode === 403) {
    parts.push(
      "— With onboarding@resend.dev you can only send to your Resend account email until you verify a domain."
    );
  }

  return parts.join(" ");
}

export async function sendEmail({ to, subject, html }: SendEmailInput): Promise<SendEmailResult> {
  const apiKey = getResendApiKey();
  if (!apiKey) {
    const message =
      "RESEND_API_KEY is not set. Add it to .env.local (replace re_xxxxxxxxx with your key from resend.com/api-keys).";
    console.error("[email]", message);
    return { sent: false, error: message };
  }

  const resend = getResendClient();
  if (!resend) {
    return { sent: false, error: "Resend client could not be initialized" };
  }

  const { data, error } = await resend.emails.send({
    from: getEmailFrom(),
    to: [to],
    subject,
    html,
  });

  if (error) {
    const message = formatResendError(error);
    console.error("[email] Resend API error:", message, { to, from: getEmailFrom() });
    return { sent: false, error: message };
  }

  if (process.env.NODE_ENV !== "production") {
    console.info("[email] Sent successfully", { to, id: data?.id });
  }

  return { sent: true, messageId: data?.id };
}
