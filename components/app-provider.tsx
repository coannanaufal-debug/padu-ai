"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { Profile, ReviewOrder } from "@/lib/types";

const KEYS = {
  profile: "padu.profile.v1",
  saved: "padu.saved.v1",
  checklists: "padu.checklists.v1",
  review: "padu.review.v1",
};

interface AppContextValue {
  hydrated: boolean;
  profile: Profile | null;
  saved: string[];
  checklists: Record<string, string[]>;
  reviewOrder: ReviewOrder | null;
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

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [profile, setProfileState] = useState<Profile | null>(null);
  const [saved, setSaved] = useState<string[]>([]);
  const [checklists, setChecklists] = useState<Record<string, string[]>>({});
  const [reviewOrder, setReviewOrderState] = useState<ReviewOrder | null>(null);

  useEffect(() => {
    setProfileState(readJson<Profile | null>(KEYS.profile, null));
    setSaved(readJson<string[]>(KEYS.saved, []));
    setChecklists(readJson<Record<string, string[]>>(KEYS.checklists, {}));
    setReviewOrderState(readJson<ReviewOrder | null>(KEYS.review, null));
    setHydrated(true);
  }, []);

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

  const resetAll = useCallback(() => {
    setProfileState(null);
    setSaved([]);
    setChecklists({});
    setReviewOrderState(null);
    Object.values(KEYS).forEach((key) => window.localStorage.removeItem(key));
  }, []);

  const value = useMemo(
    () => ({
      hydrated,
      profile,
      saved,
      checklists,
      reviewOrder,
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
