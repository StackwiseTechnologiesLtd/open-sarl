import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = [
  ...nextVitals,
  ...nextTs,
  {
    ignores: [
      "code.html",
      "DESIGN.md",
      ".cloudflare/**",
      ".vinext/**",
      "dist/**",
    ],
  },
];

export default eslintConfig;
