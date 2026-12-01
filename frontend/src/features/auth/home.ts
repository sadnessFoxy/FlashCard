import type { User } from "./api";

/** Where a signed-in account lands: admins get the console only, users the study app. */
export function homeFor(user: Pick<User, "role"> | null): "/admin" | "/spaces" {
  return user?.role === "admin" ? "/admin" : "/spaces";
}
