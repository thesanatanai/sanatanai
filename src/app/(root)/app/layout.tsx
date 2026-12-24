import { ParticleBackground } from "@/components/Particles";
import "@/css/extra.css";
import "@/css/page.css";
import MenuBar from "@/components/MenuBar";
import Footer from "@/components/Footer";
import Settings from "@/components/Settings";
import ChatApp from "@/components/ChatApp";
import { ChatStoreProvider } from "./ChatStoreProvider";
import { SideMenu } from "@/components/Notification";
import ChatRoute from "@/components/ChatRoute";
import { ReactNode, Suspense } from "react";

export const instant = false;

/**
 * The chat page, shared by `/app` and `/app/[id]`: a static shell. The access token only exists in the
 * browser's memory, so the server cannot call the API for the user. `ChatStoreProvider` gets a token from
 * the API with the refresh cookie, then loads the user, the chats and the chat named in the address (or the
 * latest one), and shows the loading screen meanwhile.
 *
 * It lives in the layout so that it stays as it is while the address moves between chats. The pages
 * under it render nothing: `ChatRoute` reads which chat to show from the address.
 */
export default function Layout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <ChatStoreProvider accessToken={null} initial={null}>
      <div className="sanatanai-app">
        <MenuBar />
        <SideMenu />
        <ChatApp />
        <Settings />
        <Footer />
        <ParticleBackground particleCount={70} />
      </div>
      <Suspense fallback={null}>
        <ChatRoute />
      </Suspense>
      {children}
    </ChatStoreProvider>
  );
}
