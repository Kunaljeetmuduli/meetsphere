import { useEffect, useState } from "react";
import { WifiOff } from "lucide-react";

const NetworkStatus = () => {
  const [online, setOnline] = useState(() => navigator.onLine);
  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => { window.removeEventListener("online", update); window.removeEventListener("offline", update); };
  }, []);
  if (online) return null;
  return <div className="flex min-h-9 items-center justify-center gap-2 border-b-2 border-foreground bg-yellow px-4 text-xs font-bold text-yellow-foreground" role="status"><WifiOff className="size-4" />You are offline. Changes will resume when your connection returns.</div>;
};

export default NetworkStatus;
