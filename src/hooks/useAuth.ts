import { useEffect } from "react";
import { supabase } from "@/services/supabase/client";
import { getProfile, signIn, signOut } from "@/services/supabase/auth";
import { useSessionStore } from "@/store/session";

export function useAuthBootstrap() {
  const { setSession, setProfile, setLoading, reset } = useSessionStore();

  useEffect(() => {
    let mounted = true;

    const init = async () => {
      const { data } = await supabase.auth.getSession();
      if (!mounted) return;
      setSession(data.session);
      if (data.session?.user) {
        const profile = await getProfile(data.session.user.id).catch(() => null);
        setProfile(profile);
      }
      setLoading(false);
    };
    init();

    const { data: sub } = supabase.auth.onAuthStateChange(async (_evt, session) => {
      setSession(session);
      if (session?.user) {
        const profile = await getProfile(session.user.id).catch(() => null);
        setProfile(profile);
      } else {
        reset();
      }
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, [reset, setLoading, setProfile, setSession]);
}

export function useAuth() {
  const { session, profile, loading } = useSessionStore();
  return {
    session,
    profile,
    loading,
    isAuthed: !!session,
    isAdmin: profile?.role === "admin",
    signIn,
    signOut,
  };
}
