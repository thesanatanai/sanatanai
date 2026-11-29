import { ParticleBackground } from "@/components/Particles";
import "@/css/extra.css";
import "@/css/page.css";
import MenuBar from "@/components/MenuBar";
import Footer from "@/components/Footer";
import Settings from "@/components/Settings";
import ChatApp from "@/components/ChatApp";
import { ChatStoreProvider } from "./ChatStoreProvider";
import { SideMenu } from "@/components/Notification";
import { SessionExpired, loadAppData, type AppData } from "@/utils/serverData";
import { redirect } from "next/navigation";
import { serverApiUrl } from "@/utils/apiUrl";
import { REFRESH_COOKIE } from "@/utils/authCookies";
import { type AuthResult } from "@/utils/api";
import { cookies } from "next/headers";

export const instant = false;
const RENEW_TIMEOUT_MS = 4000;

async function renew(refreshToken: string): Promise<AuthResult> {
  try {
    const response = await fetch(`${serverApiUrl()}/v1/auth/refresh`, {
      method: "POST",
      headers: { cookie: `${REFRESH_COOKIE}=${refreshToken}` },
      cache: "no-store",
      signal: AbortSignal.timeout(RENEW_TIMEOUT_MS),
    });
    const data = await response.json() as AuthResult;
    return data
  } catch {
    throw new Error(" Something went wrong ");
  }
}


/**
 * The chat page. The server reads the session's access token from its cookie (the proxy has
 * renewed it if it had ended), loads the user, the chats and the latest chat from the API, and
 * hands all of it to the browser together with the token, which the browser keeps in memory.
 *
 * If the API cannot be reached from here, the page still opens and the browser loads it all itself.
 */
export default async function Page() {
  const cookieStore = await cookies();
  const refreshToken = cookieStore.get(REFRESH_COOKIE)?.value;
  if(!refreshToken) return redirect("/welcome?logout=true");
  const { accessToken, user, refreshToken: refreshNew } = await renew(refreshToken);

  let initial: Omit<AppData, "user"> | null = null;
  if (accessToken) {
    try {
      initial = await loadAppData(accessToken);
    } catch (error) {
      if (error instanceof SessionExpired) redirect("/welcome?logout=true");
      console.error("[app] Could not load the chat page's data on the server:", error);
    }
  }
  const final: AppData | null = initial ? { ...initial, user } : null;


  return (
    <ChatStoreProvider accessToken={accessToken} refreshNew={refreshNew} initial={final}>
      <div className="sanatanai-app">
        <MenuBar />
        <SideMenu />
        <ChatApp />
        <Settings />
        <Footer />
        <ParticleBackground particleCount={70} />
      </div>
    </ChatStoreProvider>
  );
}
