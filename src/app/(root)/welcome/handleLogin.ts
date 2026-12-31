import { logger } from "@/utils/utils";
import { signInWithGoogle } from "@/utils/api";
import { CredentialResponse } from "@react-oauth/google";

/** Signs in with Google's answer and opens the app. @returns false when that failed */
export default async function handleLogin(
  credentialResponse: CredentialResponse,
  lang: "en" | "hi"
) {
  const googleToken = credentialResponse.credential;
  if (!googleToken) return false;
  try {
    await signInWithGoogle(googleToken, lang);
    window.location.href = "/app";
    return true;
  } catch (err) {
    logger("Sign-in failed:", err);
    return false;
  }
}
