"use client";
import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { supabase } from "./supabase";

const AppCtx = createContext(null);

// The signed-in person's membership (role + centre) is kept on this device so the app can
// draw its screens straight away on the next visit, while a fresh copy loads from Supabase.
// It only decides what the screens show: every read and write is still checked by Supabase
// with the real session, and the fresh copy replaces it a moment later.
const CACHE_KEY = "daftar-member";
const readCached = (userId) => {
  try {
    const c = JSON.parse(localStorage.getItem(CACHE_KEY) || "null");
    return c && c.userId === userId ? c.member : null;
  } catch { return null; }
};
const writeCached = (userId, member) => {
  try {
    if (userId && member) localStorage.setItem(CACHE_KEY, JSON.stringify({ userId, member }));
    else localStorage.removeItem(CACHE_KEY);
  } catch {}
};

export function AppProvider({ children }) {
  const [session, setSession] = useState(null);
  const [member, setMember] = useState(null);
  const [ready, setReady] = useState(false);
  const [toastMsg, setToastMsg] = useState("");

  const loadMember = useCallback(async (sess) => {
    if (!sess) { setMember(null); writeCached(null, null); return; }
    await supabase.rpc("claim_invites");
    const { data, error } = await supabase
      .from("members")
      .select("id, role, teacher_id, centre:centres(id, name, city)")
      .eq("user_id", sess.user.id)
      .order("created_at", { ascending: true })
      .limit(1);
    if (error) return; // keep what is on screen; the next load tries again
    const m = data && data[0] ? data[0] : null;
    setMember(m);
    writeCached(sess.user.id, m);
  }, []);

  // Show the saved membership at once when there is one, then refresh it in the background.
  const start = useCallback(async (sess, isAlive = () => true) => {
    const cached = sess ? readCached(sess.user.id) : null;
    if (cached) {
      setMember(cached);
      setReady(true);
      loadMember(sess);
      return;
    }
    setReady(false);
    await loadMember(sess);
    if (isAlive()) setReady(true);
  }, [loadMember]);

  useEffect(() => {
    let alive = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!alive) return;
      setSession(data.session);
      start(data.session, () => alive);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((event, s) => {
      setSession(s);
      if (event === "SIGNED_OUT") writeCached(null, null);
      if (event === "SIGNED_IN" || event === "SIGNED_OUT") start(s);
    });
    return () => { alive = false; sub.subscription.unsubscribe(); };
  }, [start]);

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
