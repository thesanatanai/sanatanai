import { ParticleBackground } from "@/components/Particles";
import "@/css/extra.css";
import "@/css/page.css";
import MenuBar from "@/components/MenuBar";
import Footer from "@/components/Footer";
import Settings from "@/components/Settings";
import ChatApp from "@/components/ChatApp";
import { ChatStoreProvider } from "./ChatStoreProvider";
import { SideMenu } from "@/components/Notification";

export const instant = false;

/**
 * The chat page: a static shell. The access token only exists in the browser's memory, so the
 * server cannot call the API for the user. `ChatStoreProvider` gets a token from the API with the
 * refresh cookie, then loads the user, the chats and the latest chat, and shows the loading screen meanwhile.
 */
export default function Page() {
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
    </ChatStoreProvider>
  );
}
