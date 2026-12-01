import { Redirect, Stack } from "expo-router";

import { homeFor } from "../../src/features/auth/home";
import { useAuthStore } from "../../src/features/auth/useAuthStore";

export default function AuthLayout() {
  const status = useAuthStore((s) => s.status);
  const user = useAuthStore((s) => s.user);
  if (status === "signedIn") return <Redirect href={homeFor(user)} />;
  return <Stack screenOptions={{ headerShown: false, animation: "fade" }} />;
}
