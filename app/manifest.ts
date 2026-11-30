import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "OPEN SARL",
    short_name: "OPEN",
    description: "Infrastructure advisory and engineering in the DRC and Central Africa.",
    start_url: `${siteUrl}/fr`,
    scope: siteUrl,
    display: "browser",
    background_color: "#000068",
    theme_color: "#000068",
    lang: "fr",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}