/** Marker meaning "the API lives on the same address as the web page". */
export const SAME_ORIGIN = "same-origin";

/**
 * The API origin to call. `same-origin` (web builds served behind one proxy, e.g. a
 * Cloudflare quick tunnel whose address changes on every start) resolves to the page's
 * own origin, so the build does not have to know its public address.
 */
export function resolveApiUrl(raw: string, pageOrigin: string | null): string {
  if (raw !== SAME_ORIGIN) return raw;
  if (!pageOrigin) {
    throw new Error(
      "API_URL=same-origin only works for the web build; set a full URL for native.",
    );
  }
  return pageOrigin;
}
