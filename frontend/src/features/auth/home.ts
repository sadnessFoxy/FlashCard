import type { User } from "./api";

export type Home = "/admin" | "/spaces" | "/verify-email";

/**
 * Where a signed-in account lands: admins get the console only; a user whose email is
 * not verified yet only gets the verification screen; everyone else the study app.
 */
export function homeFor(
  user: Pick<User, "role" | "email_verified"> | null,
): Home {
  if (user?.role === "admin") return "/admin";
  if (user && !user.email_verified) return "/verify-email";
  return "/spaces";
}
