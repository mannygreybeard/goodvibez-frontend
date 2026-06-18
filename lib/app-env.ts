export const APP_ENV = process.env.NEXT_PUBLIC_APP_ENV ?? "demo";

/** Mock API fallbacks are only enabled in demo mode. */
export const USE_MOCK_FALLBACK = APP_ENV === "demo";
