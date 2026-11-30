import { resolveApiUrl, SAME_ORIGIN } from "../../src/config/apiUrl";

it("keeps a full API URL as is", () => {
  expect(
    resolveApiUrl("https://api.example.com", "https://web.example.com"),
  ).toBe("https://api.example.com");
});

it("uses the page address for same-origin builds", () => {
  expect(resolveApiUrl(SAME_ORIGIN, "https://abc.trycloudflare.com")).toBe(
    "https://abc.trycloudflare.com",
  );
});

it("refuses same-origin without a page (native apps)", () => {
  expect(() => resolveApiUrl(SAME_ORIGIN, null)).toThrow(/web build/);
});
