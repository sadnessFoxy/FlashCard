import type { QueryClient } from "@tanstack/react-query";

interface UserSource {
  getState: () => { user: { id: string } | null };
  subscribe: (
    listener: (state: { user: { id: string } | null }) => void,
  ) => () => void;
}

/** Drop all cached data whenever the signed-in account changes, so nobody sees another account's data. */
export function clearCacheWhenUserChanges(
  store: UserSource,
  client: QueryClient,
): () => void {
  let lastUserId = store.getState().user?.id ?? null;
  return store.subscribe((state) => {
    const userId = state.user?.id ?? null;
    if (userId === lastUserId) return;
    lastUserId = userId;
    client.clear();
  });
}

/** Web: tabs share the login cookie, so re-check the account whenever this tab becomes visible. */
export function recheckWhenTabVisible(recheck: () => void): () => void {
  if (
    typeof document === "undefined" ||
    typeof document.addEventListener !== "function"
  ) {
    return () => {};
  }
  const onChange = () => {
    if (document.visibilityState === "visible") recheck();
  };
  document.addEventListener("visibilitychange", onChange);
  return () => document.removeEventListener("visibilitychange", onChange);
}
