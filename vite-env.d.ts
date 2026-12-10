/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_MAIL_PREVIEW?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}