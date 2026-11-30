import { QueryClient } from "@tanstack/react-query";
import { create } from "zustand";

import { ApiError } from "../../src/api/errors";
import { clearCacheWhenUserChanges } from "../../src/features/auth/accountGuard";
import { getMe } from "../../src/features/auth/api";
import { useAuthStore } from "../../src/features/auth/useAuthStore";

jest.mock("../../src/features/auth/api", () => ({
  getMe: jest.fn(),
  logout: jest.fn(),
}));
jest.mock("../../src/i18n", () => ({ __esModule: true, default: { language: "vi", changeLanguage: jest.fn() } }));

type U = { id: string } | null;

function setup(initial: U) {
  const store = create<{ user: U }>(() => ({ user: initial }));
  const client = new QueryClient({ defaultOptions: { queries: { gcTime: Infinity } } });
  client.setQueryData(["spaces"], ["space of the previous account"]);
  const stop = clearCacheWhenUserChanges(store, client);
  return { store, client, stop };
}

describe("clearCacheWhenUserChanges", () => {
  it("clears the cache when another account signs in", () => {
    const { store, client } = setup({ id: "a" });
    store.setState({ user: null });
    expect(client.getQueryData(["spaces"])).toBeUndefined();
    client.setQueryData(["spaces"], ["stale"]);
    store.setState({ user: { id: "b" } });
    expect(client.getQueryData(["spaces"])).toBeUndefined();
  });

  it("keeps the cache when the same account is only updated", () => {
    const { store, client } = setup({ id: "a" });
    store.setState({ user: { id: "a" } });
    expect(client.getQueryData(["spaces"])).toEqual(["space of the previous account"]);
  });

  it("stops after unsubscribe", () => {
    const { store, client, stop } = setup({ id: "a" });
    stop();
    store.setState({ user: { id: "b" } });
    expect(client.getQueryData(["spaces"])).toBeDefined();
  });
});

describe("useAuthStore.recheck", () => {
  const user = (id: string) => ({ id, email: `${id}@example.com`, locale: "vi" }) as never;

  beforeEach(() => useAuthStore.setState({ status: "signedIn", user: user("a") }));

  it("switches to the account another tab signed in to", async () => {
    (getMe as jest.Mock).mockResolvedValue(user("b"));
    await useAuthStore.getState().recheck();
    expect(useAuthStore.getState().user).toMatchObject({ id: "b" });
  });

  it("keeps the same user object when nothing changed", async () => {
    const before = useAuthStore.getState().user;
    (getMe as jest.Mock).mockResolvedValue(user("a"));
    await useAuthStore.getState().recheck();
    expect(useAuthStore.getState().user).toBe(before);
  });

  it("signs out when another tab logged out", async () => {
    (getMe as jest.Mock).mockRejectedValue(new ApiError("UNAUTHORIZED", "no", 401));
    await useAuthStore.getState().recheck();
    expect(useAuthStore.getState().status).toBe("signedOut");
  });

  it("stays signed in on a network error", async () => {
    (getMe as jest.Mock).mockRejectedValue(new ApiError("NETWORK_ERROR", "offline"));
    await useAuthStore.getState().recheck();
    expect(useAuthStore.getState().status).toBe("signedIn");
  });
});
