import AppRail from "@/components/AppRail";
import MobileNav from "@/components/MobileNav";
import Navbar from "@/components/Navbar";
import NetworkStatus from "@/components/NetworkStatus";
import { useLocation } from "react-router-dom";

const Layout = ({ children, showSidebar = true, showMobileNav = true }) => {
  const { pathname } = useLocation();
  const activeMobileConversation = /^\/messages\/[^/]+/.test(pathname);

  return <div className="flex h-dvh overflow-hidden bg-background">
    <a href="#main-content" className="fixed left-3 top-3 z-[100] -translate-y-20 rounded-md bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground focus:translate-y-0">Skip to content</a>
    {showSidebar && <AppRail />}
    <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
      {!activeMobileConversation && <Navbar standalone={!showSidebar} />}
      <NetworkStatus />
      <main id="main-content" tabIndex="-1" className={showSidebar ? activeMobileConversation ? "min-h-0 flex-1 overflow-hidden md:pb-0" : "min-h-0 flex-1 overflow-y-auto pb-[68px] md:pb-0" : "min-h-0 flex-1 overflow-y-auto"}>
        {children}
      </main>
    </div>
    {showSidebar && showMobileNav && !activeMobileConversation && <MobileNav />}
  </div>
};

export default Layout;
