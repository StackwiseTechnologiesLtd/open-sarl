import type { MailTemplate } from "@/lib/mail/types";
import { contactEmail, officeAddressLines, siteUrl } from "@/lib/site";

export const defaultMailTemplates: MailTemplate[] = [
  {
    id: "sig-open-fr",
    kind: "signature",
    title: "OPEN — signature (FR)",
    html: `<p style="margin:0 0 4px;font-weight:600">OPEN SARL</p>
<p style="margin:0 0 4px;font-size:13px;color:#334155">Optimum Engineering Service</p>
<p style="margin:0 0 4px;font-size:13px"><a href="mailto:${contactEmail}">${contactEmail}</a> · <a href="${siteUrl}">opensarl.com</a></p>
<p style="margin:0;font-size:12px;color:#64748b">${officeAddressLines[0]}<br>${officeAddressLines[1]}</p>`,
    text: `OPEN SARL\n${contactEmail} · ${siteUrl}\n${officeAddressLines.join(", ")}`,
  },
  {
    id: "sig-open-en",
    kind: "signature",
    title: "OPEN — signature (EN)",
    html: `<p style="margin:0 0 4px;font-weight:600">OPEN SARL</p>
<p style="margin:0 0 4px;font-size:13px;color:#334155">Infrastructure advisory &amp; engineering</p>
<p style="margin:0 0 4px;font-size:13px"><a href="mailto:${contactEmail}">${contactEmail}</a> · <a href="${siteUrl}">opensarl.com</a></p>
<p style="margin:0;font-size:12px;color:#64748b">${officeAddressLines[0]}<br>${officeAddressLines[1]}</p>`,
    text: `OPEN SARL\n${contactEmail} · ${siteUrl}\n${officeAddressLines.join(", ")}`,
  },
  {
    id: "tpl-ack-fr",
    kind: "template",
    title: "Accusé de réception (FR)",
    html: `<p>Bonjour,</p>
<p>Nous avons bien reçu votre message et reviendrons vers vous sous peu avec les prochaines étapes.</p>
<p>Cordialement,</p>`,
    text:
      "Bonjour,\n\nNous avons bien reçu votre message et reviendrons vers vous sous peu avec les prochaines étapes.\n\nCordialement,",
  },
  {
    id: "tpl-ack-en",
    kind: "template",
    title: "Acknowledgement (EN)",
    html: `<p>Hello,</p>
<p>Thank you for your message. We will follow up shortly with next steps.</p>
<p>Kind regards,</p>`,
    text: "Hello,\n\nThank you for your message. We will follow up shortly with next steps.\n\nKind regards,",
  },
];