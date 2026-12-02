import { isAdminEmailDevLogEnabled } from "@/lib/admin-config";
import { isMailDevLogEnabled, sendViaCloudflareEmail } from "@/lib/mail/cloudflare-email";
import { workerEnvString } from "@/lib/worker-env";

function adminOtpEmailFrom(): string {
  return workerEnvString("ADMIN_EMAIL_FROM") || "OPEN Admin <noreply@opensarl.com>";
}

export async function sendAdminLoginCode(email: string, code: string): Promise<boolean> {
  const text = [
    `Votre code de connexion OPEN est : ${code}`,
    "",
    "Il expire dans 10 minutes. Si vous n'êtes pas à l'origine de cette demande, ignorez ce message.",
    "",
    `Your OPEN admin sign-in code is: ${code}`,
    "",
    "It expires in 10 minutes. If you did not request this, you can ignore this email.",
  ].join("\n");

  const sent = await sendViaCloudflareEmail({
    from: adminOtpEmailFrom(),
    to: [email],
    subject: "OPEN — code de connexion admin",
    text,
  });

  if (sent) return true;
  if (isAdminEmailDevLogEnabled() || isMailDevLogEnabled()) {
    console.info(`[admin-otp] sign-in code for ${email}: ${code}`);
    return true;
  }
  return false;
}