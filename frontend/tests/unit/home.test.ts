import { homeFor } from "../../src/features/auth/home";

describe("homeFor", () => {
  it("sends admins to the console and everyone else to their spaces", () => {
    expect(homeFor({ role: "admin" })).toBe("/admin");
    expect(homeFor({ role: "user" })).toBe("/spaces");
    expect(homeFor(null)).toBe("/spaces");
  });
});
