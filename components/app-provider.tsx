"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { Session, SupabaseClient } from "@supabase/supabase-js";

import { getSupabaseBrowser } from "@/lib/supabase-browser";
import type { Profile, ReviewOrder } from "@/lib/types";
import {
  deleteCloudData,
  pullCloudToLocal,
  pushLocalToCloud,
  type UserSyncState,
} from "@/lib/user-sync";

const KEYS = {
  profile: "padu.profile.v1",
  saved: "padu.saved.v1",
  checklists: "padu.checklists.v1",
  review: "padu.review.v1",
  reviewJob: "padu.review.lastJob.v1",
  reviewResult: "padu.review.lastResult.v1",
};

type CloudState = "local" | "synced" | "error";

interface AppContextValue {
  hydrated: boolean;
  profile: Profile | null;
  saved: string[];
  checklists: Record<string, string[]>;
  reviewOrder: ReviewOrder | null;
  session: Session | null;
  isAnonymous: boolean;
  cloudState: CloudState;
  syncNow: () => Promise<void>;
  setProfile: (profile: Profile | null) => void;
  toggleSaved: (opportunityId: string) => void;
  toggleDocument: (opportunityId: string, document: string) => void;
  setReviewOrder: (order: ReviewOrder | null) => void;
  resetAll: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function isAnonymousSession(session: Session | null): boolean {
  return !!session && !session.user.email;
}

function snapshotOf(userId: string, state: UserSyncState): string {
  return JSON.stringify({
    userId,
    profile: state.profile,
    saved: state.saved,
    checklists: state.checklists,
  });
}

function timestampOf(value: string | null | undefined): number {
  if (!value) return 0;
  const time = Date.parse(value);
  return Number.isNaN(time) ? 0 : time;
}

// StrictMode menjalankan effect mount dua kali: pastikan hanya satu anonim sign-in.
let anonymousSignIn: Promise<Session | null> | null = null;
function ensureAnonymousSession(sb: SupabaseClient): Promise<Session | null> {
  if (!anonymousSignIn) {
    anonymousSignIn = sb.auth
      .signInAnonymously()
      .then(({ data, error }) => (error ? null : data.session))
      .catch(() => null)
      .finally(() => {
        anonymousSignIn = null;
      });
  }
  return anonymousSignIn;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [profile, setProfileState] = useState<Profile | null>(null);
  const [saved, setSaved] = useState<string[]>([]);
  const [checklists, setChecklists] = useState<Record<string, string[]>>({});
  const [reviewOrder, setReviewOrderState] = useState<ReviewOrder | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [cloudState, setCloudState] = useState<CloudState>("local");
  const [syncReady, setSyncReady] = useState(false);

  const sbRef = useRef<SupabaseClient | null>(null);
  const sessionRef = useRef<Session | null>(null);
  const lastPushedRef = useRef<string | null>(null);

  const applySession = useCallback((next: Session | null) => {
    sessionRef.current = next;
    setSession(next);
    setIsAnonymous(isAnonymousSession(next));
  }, []);

  const pushToCloud = useCallback(
    async (userId: string, state: UserSyncState, force = false) => {
      const sb = sbRef.current;
      if (!sb) return;
      const snapshot = snapshotOf(userId, state);
      if (!force && snapshot === lastPushedRef.current) return;
      try {
        await pushLocalToCloud(sb, userId, state);
        lastPushedRef.current = snapshot;
        setCloudState("synced");
      } catch {
        setCloudState("error");
      }
    },
    [],
  );

  useEffect(() => {
    let cancelled = false;

    // 1. Baca localStorage seperti sebelumnya; render tidak menunggu auth.
    const localProfile = readJson<Profile | null>(KEYS.profile, null);
    const localSaved = readJson<string[]>(KEYS.saved, []);
    const localChecklists = readJson<Record<string, string[]>>(
      KEYS.checklists,
      {},
    );
    setProfileState(localProfile);
    setSaved(localSaved);
    setChecklists(localChecklists);
    setReviewOrderState(readJson<ReviewOrder | null>(KEYS.review, null));
    setHydrated(true);

    // 2. Tanpa klien Supabase, tetap berjalan localStorage-only.
    const sb = getSupabaseBrowser();
    if (!sb) {
      setCloudState("local");
      setSyncReady(true);
      return;
    }
    sbRef.current = sb;

    // 6. Ikuti perubahan sesi; unsubscribe saat unmount.
    const { data: authData } = sb.auth.onAuthStateChange((_event, next) => {
      if (cancelled) return;
      applySession(next);
    });
    const unsubscribe = () => authData.subscription.unsubscribe();

    void (async () => {
      try {
        const { data: authResult, error: sessionError } =
          await sb.auth.getSession();
        if (sessionError) throw sessionError;
        let current = authResult.session;

        // 3. Guest otomatis mendapat sesi anonim; gagal → localStorage-only.
        if (!current) {
          current = await ensureAnonymousSession(sb);
          if (!current) {
            if (!cancelled) setCloudState("local");
            return;
          }
        }
        if (cancelled) return;

        // 4. Simpan session / isAnonymous.
        applySession(current);

        const localState: UserSyncState = {
          profile: localProfile,
          saved: localSaved,
          checklists: localChecklists,
        };

        // 5. Samakan cloud dan lokal.
        if (isAnonymousSession(current)) {
          await pushToCloud(current.user.id, localState);
        } else {
          const cloud = await pullCloudToLocal(sb, current.user.id);
          if (cancelled) return;
          const cloudTime = timestampOf(cloud.profile?.updatedAt);
          const localTime = timestampOf(localProfile?.updatedAt);
          if (cloudTime > localTime) {
            setProfileState(cloud.profile);
            setSaved(cloud.saved);
            setChecklists(cloud.checklists);
            lastPushedRef.current = snapshotOf(current.user.id, cloud);
            setCloudState("synced");
          } else {
            await pushToCloud(current.user.id, localState);
          }
        }
      } catch {
        if (!cancelled) setCloudState("error");
      } finally {
        if (!cancelled) setSyncReady(true);
      }
    })();

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [applySession, pushToCloud]);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(KEYS.profile, JSON.stringify(profile));
  }, [profile, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(KEYS.saved, JSON.stringify(saved));
  }, [saved, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(KEYS.checklists, JSON.stringify(checklists));
  }, [checklists, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(KEYS.review, JSON.stringify(reviewOrder));
  }, [reviewOrder, hydrated]);

  // Sinkron lanjutan: debounce ~500ms, lewati snapshot yang sama persis.
  const activeUserId = session?.user.id ?? null;
  useEffect(() => {
    if (!hydrated || !syncReady || !activeUserId) return;
    const state: UserSyncState = { profile, saved, checklists };
    if (snapshotOf(activeUserId, state) === lastPushedRef.current) return;
    const timer = window.setTimeout(() => {
      void pushToCloud(activeUserId, state);
    }, 500);
    return () => window.clearTimeout(timer);
  }, [hydrated, syncReady, activeUserId, profile, saved, checklists, pushToCloud]);

  const setProfile = useCallback((next: Profile | null) => {
    setProfileState(next);
  }, []);

  const toggleSaved = useCallback((opportunityId: string) => {
    setSaved((current) =>
      current.includes(opportunityId)
        ? current.filter((id) => id !== opportunityId)
        : [...current, opportunityId],
    );
  }, []);

  const toggleDocument = useCallback(
    (opportunityId: string, document: string) => {
      setChecklists((current) => {
        const existing = current[opportunityId] ?? [];
        const next = existing.includes(document)
          ? existing.filter((item) => item !== document)
          : [...existing, document];
        return { ...current, [opportunityId]: next };
      });
    },
    [],
  );

  const setReviewOrder = useCallback((next: ReviewOrder | null) => {
    setReviewOrderState(next);
  }, []);

  const syncNow = useCallback(async () => {
    const current = sessionRef.current;
    if (!current || !sbRef.current) return;
    await pushToCloud(
      current.user.id,
      { profile, saved, checklists },
      true,
    );
  }, [profile, saved, checklists, pushToCloud]);

  const resetAll = useCallback(() => {
    setProfileState(null);
    setSaved([]);
    setChecklists({});
    setReviewOrderState(null);
    Object.values(KEYS).forEach((key) => window.localStorage.removeItem(key));

    const sb = sbRef.current;
    const current = sessionRef.current;
    if (sb && current) {
      void deleteCloudData(sb, current.user.id)
        .then(() => {
          lastPushedRef.current = snapshotOf(current.user.id, {
            profile: null,
            saved: [],
            checklists: {},
          });
          setCloudState("synced");
        })
        .catch(() => setCloudState("error"));
    }
  }, []);

  const value = useMemo(
    () => ({
      hydrated,
      profile,
      saved,
      checklists,
      reviewOrder,
      session,
      isAnonymous,
      cloudState,
      syncNow,
      setProfile,
      toggleSaved,
      toggleDocument,
      setReviewOrder,
      resetAll,
    }),
    [
      hydrated,
      profile,
      saved,
      checklists,
      reviewOrder,
      session,
      isAnonymous,
      cloudState,
      syncNow,
      setProfile,
      toggleSaved,
      toggleDocument,
      setReviewOrder,
      resetAll,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp harus dipakai di dalam AppProvider");
  }
  return context;
}
