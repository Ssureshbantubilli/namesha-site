/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_GOOGLE_CLIENT_ID?: string;
  readonly VITE_FACEBOOK_APP_ID?: string;
  readonly VITE_APP_NAME?: string;
  readonly VITE_APP_OWNER?: string;
  readonly VITE_PEOPLE?: string;
  readonly VITE_PRIMARY_LOCATION?: string;
  readonly BASE_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
