import { isAdminEmailDevLogEnabled } from "@/lib/admin-config";

function adminOtpEmailFrom(): string {
  return process.env.ADMIN_EMAIL_FROM?.trim() || "OPEN Admin <noreply@opensarl.com>";
}

export async function sendAdminLoginCode(email: string, code: string): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY?.trim();

  if (!apiKey) {
    if (isAdminEmailDevLogEnabled()) {
      console.info(`[admin-otp] sign-in code for ${email}: ${code}`);
      return true;
    }
    return false;
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: adminOtpEmailFrom(),
      to: [email],
      subject: "OPEN — code de connexion admin",
      text: [
        `Votre code de connexion OPEN est : ${code}`,
        "",
        "Il expire dans 10 minutes. Si vous n'êtes pas à l'origine de cette demande, ignorez ce message.",
        "",
        `Your OPEN admin sign-in code is: ${code}`,
        "",
        "It expires in 10 minutes. If you did not request this, you can ignore this email.",
      ].join("\n"),
    }),
  });

  return res.ok;
}