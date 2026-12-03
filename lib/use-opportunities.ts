"use client";

import { useEffect, useState } from "react";
import { OPPORTUNITIES } from "@/lib/data";
import type { Opportunity } from "@/lib/types";
import type { OpportunitySource } from "@/lib/db/opportunities";

interface OpportunitiesState {
  opportunities: Opportunity[];
  source: OpportunitySource;
}

/**
 * Start with the bundled seed data, then quietly upgrade to the API response.
 * On static export (or any failed request) the seed data stays in place.
 */
export function useOpportunities(): OpportunitiesState {
  const [state, setState] = useState<OpportunitiesState>({
    opportunities: OPPORTUNITIES,
    source: "seed",
  });

  useEffect(() => {
    let active = true;
    const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

    fetch(`${basePath}/api/opportunities`, { cache: "no-store" })
      .then((response) => {
        if (!response.ok) throw new Error("Opportunities API unavailable");
        return response.json() as Promise<unknown>;
      })
      .then((payload: unknown) => {
        if (!active || typeof payload !== "object" || payload === null) return;
        const { opportunities, source } = payload as {
          opportunities?: unknown;
          source?: unknown;
        };
        if (!Array.isArray(opportunities) || opportunities.length === 0) return;
        setState({
          opportunities: opportunities as Opportunity[],
          source: source === "db" ? "db" : "seed",
        });
      })
      .catch(() => {
        // Keep the local seed data; the API is optional.
      });

    return () => {
      active = false;
    };
  }, []);

  return state;
}
