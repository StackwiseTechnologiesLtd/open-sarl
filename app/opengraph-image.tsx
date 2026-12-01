import { openGraphImageContentType, openGraphImageSize, renderDefaultLocaleOgImage } from "@/lib/og-image-response";

export const alt = "OPEN SARL";
export const size = openGraphImageSize;
export const contentType = openGraphImageContentType;

/** Legacy `/opengraph-image` — French default (canonical locale routes use `/fr/opengraph-image`). */
export default function OpenGraphImage() {
  return renderDefaultLocaleOgImage("fr");
}