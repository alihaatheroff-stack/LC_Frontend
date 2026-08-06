/** Vite base path, always ending with `/` (e.g. `/v1/`). */
export const APP_BASE = import.meta.env.BASE_URL || "/";

/** Absolute app URL under the configured base (e.g. `appPath("auth")` → `/v1/auth`). */
export function appPath(path = ""): string {
  const normalized = path.replace(/^\/+/, "");
  return normalized ? `${APP_BASE}${normalized}` : APP_BASE;
}

/**
 * Prefix local public assets with the Vite base.
 * Leaves absolute http(s)/data/blob URLs unchanged.
 * e.g. assetUrl("/images/foo.png") → "/v1/images/foo.png"
 */
export function assetUrl(path: string): string {
  if (!path) return path;
  if (/^(?:https?:|data:|blob:)/i.test(path)) return path;
  return appPath(path);
}
