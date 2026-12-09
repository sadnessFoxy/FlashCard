import { homeFor } from "../../src/features/auth/home";

describe("homeFor", () => {
  it("sends admins to the console and verified users to their spaces", () => {
    expect(homeFor({ role: "admin", email_verified: true })).toBe("/admin");
    expect(homeFor({ role: "user", email_verified: true })).toBe("/spaces");
    expect(homeFor(null)).toBe("/spaces");
  });

  it("keeps an unverified account on the code screen", () => {
    expect(homeFor({ role: "user", email_verified: false })).toBe(
      "/verify-email",
    );
    // Admins are made by a script that marks them verified.
    expect(homeFor({ role: "admin", email_verified: false })).toBe("/admin");
  });
});
