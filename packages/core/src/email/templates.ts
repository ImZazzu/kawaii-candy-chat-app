import { BRAND_NAME } from "../config/brand";

function emailLayout(content: string): string {
  return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head>
<body style="margin:0;padding:0;background:#0f0a1a;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#0f0a1a;padding:40px 20px;">
    <tr><td align="center">
      <table width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#1a1229;border-radius:12px;border:1px solid rgba(139,92,246,0.3);">
        <tr><td style="padding:32px 28px;">
          <p style="margin:0 0 24px;font-size:20px;font-weight:700;background:linear-gradient(135deg,#a78bfa,#e879f9);-webkit-background-clip:text;-webkit-text-fill-color:transparent;">${BRAND_NAME}</p>
          ${content}
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

function ctaButton(href: string, label: string): string {
  return `<a href="${href}" style="display:inline-block;margin:24px 0;padding:12px 28px;background:linear-gradient(135deg,#7c3aed,#c026d3);color:#ffffff;text-decoration:none;border-radius:8px;font-weight:600;font-size:15px;">${label}</a>`;
}

export function verifyEmailTemplate(verifyUrl: string): string {
  return emailLayout(`
    <h1 style="margin:0 0 12px;font-size:22px;color:#f3f0ff;">Verify your email</h1>
    <p style="margin:0 0 8px;font-size:15px;line-height:1.6;color:#c4b5fd;">Thanks for signing up for ${BRAND_NAME}! Click the button below to verify your email address.</p>
    ${ctaButton(verifyUrl, "Verify email")}
    <p style="margin:16px 0 0;font-size:13px;color:#8b7cb3;">This link expires in 24 hours. If you didn't create an account, you can ignore this email.</p>
  `);
}

export function resetPasswordTemplate(resetUrl: string): string {
  return emailLayout(`
    <h1 style="margin:0 0 12px;font-size:22px;color:#f3f0ff;">Reset your password</h1>
    <p style="margin:0 0 8px;font-size:15px;line-height:1.6;color:#c4b5fd;">We received a request to reset your ${BRAND_NAME} password. Click below to choose a new one.</p>
    ${ctaButton(resetUrl, "Reset password")}
    <p style="margin:16px 0 0;font-size:13px;color:#8b7cb3;">This link expires in 1 hour. If you didn't request a reset, you can safely ignore this email.</p>
  `);
}

export function passwordChangedTemplate(): string {
  return emailLayout(`
    <h1 style="margin:0 0 12px;font-size:22px;color:#f3f0ff;">Password changed</h1>
    <p style="margin:0;font-size:15px;line-height:1.6;color:#c4b5fd;">Your ${BRAND_NAME} password was successfully changed. If you didn't make this change, contact support immediately.</p>
  `);
}
