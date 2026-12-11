"use client";
import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { supabase } from "./supabase";

const AppCtx = createContext(null);

export function AppProvider({ children }) {
  const [session, setSession] = useState(null);
  const [member, setMember] = useState(null);
  const [ready, setReady] = useState(false);
  const [toastMsg, setToastMsg] = useState("");

  const loadMember = useCallback(async (sess) => {
    if (!sess) { setMember(null); return; }
    await supabase.rpc("claim_invites");
    const { data } = await supabase
      .from("members")
      .select("id, role, teacher_id, centre:centres(id, name, city)")
      .eq("user_id", sess.user.id)
      .order("created_at", { ascending: true })
      .limit(1);
    setMember(data && data[0] ? data[0] : null);
  }, []);

  useEffect(() => {
    let alive = true;
    supabase.auth.getSession().then(async ({ data }) => {
      if (!alive) return;
      setSession(data.session);
      await loadMember(data.session);
      if (alive) setReady(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((event, s) => {
      setSession(s);
      if (event === "SIGNED_IN" || event === "SIGNED_OUT") {
        setReady(false);
        loadMember(s).then(() => setReady(true));
      }
    });
    return () => { alive = false; sub.subscription.unsubscribe(); };
  }, [loadMember]);

  const toast = useCallback((m) => { setToastMsg(m); setTimeout(() => setToastMsg(""), 1800); }, []);
  const refreshMember = useCallback(() => loadMember(session), [loadMember, session]);

  return (
    <AppCtx.Provider value={{ session, member, ready, toast, refreshMember }}>
      {children}
      <div className={`toast ${toastMsg ? "on" : ""}`} role="status">{toastMsg}</div>
    </AppCtx.Provider>
  );
}

export const useApp = () => useContext(AppCtx);
