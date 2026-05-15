import { create } from "zustand";
import type { Session } from "@supabase/supabase-js";
import type { Profile } from "@/types/db";

type SessionState = {
  session: Session | null;
  profile: Profile | null;
  loading: boolean;
  setSession: (s: Session | null) => void;
  setProfile: (p: Profile | null) => void;
  setLoading: (v: boolean) => void;
  reset: () => void;
};

export const useSessionStore = create<SessionState>((set) => ({
  session: null,
  profile: null,
  loading: true,
  setSession: (session) => set({ session }),
  setProfile: (profile) => set({ profile }),
  setLoading: (loading) => set({ loading }),
  reset: () => set({ session: null, profile: null }),
}));
