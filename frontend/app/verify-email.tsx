import { Redirect } from "expo-router";

import { SplashScreen } from "../src/components/feedback/SplashScreen";
import { homeFor } from "../src/features/auth/home";
import { useAuthStore } from "../src/features/auth/useAuthStore";
import { VerifyEmailScreen } from "../src/features/auth/VerifyEmailScreen";

// U2: the only screen an unverified account can open; it moves on once verified.
export default function VerifyEmail() {
  const status = useAuthStore((s) => s.status);
  const user = useAuthStore((s) => s.user);

  if (status === "unknown") return <SplashScreen />;
  if (status !== "signedIn") return <Redirect href="/" />;
  const home = homeFor(user);
  if (home !== "/verify-email") return <Redirect href={home} />;
  return <VerifyEmailScreen />;
}
