import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { signInWithGoogle } from "@/lib/api";

const GoogleButton = () => {
  const handleGoogle = async () => {
    try {
      await signInWithGoogle();
    } catch (error) {
      toast.error(error?.response?.data?.message || "Google sign-in is not available");
    }
  };

  return (
    <Button type="button" variant="outline" className="h-11 w-full" onClick={handleGoogle}>
      <span className="grid size-5 place-items-center rounded-sm border text-xs font-bold" aria-hidden="true">G</span>
      Continue with Google
    </Button>
  );
};

export default GoogleButton;
