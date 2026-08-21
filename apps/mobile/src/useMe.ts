import { useCallback, useEffect, useState } from "react";
import type { Tier } from "@consense/core";
import { API_BASE_URL } from "./config";

/**
 * Tier/credits used to live inside MainApp's own state. Pulled out here once
 * the Ask/History/Account split needed the same data in more than one tab.
 */
export function useMe(getToken?: () => Promise<string | null>) {
  const [tier, setTier] = useState<Tier>("free");
  const [tierLabel, setTierLabel] = useState<string | null>(null);
  const [credits, setCredits] = useState<number | null>(null);
  const [monthlyCredits, setMonthlyCredits] = useState<number | null>(null);

  const refresh = useCallback(async () => {
    try {
      const token = await getToken?.();
      const res = await fetch(`${API_BASE_URL}/api/me`, {
        headers: token ? { authorization: `Bearer ${token}` } : {},
      });
      const data = await res.json();
      setTier(data.tier ?? "free");
      setTierLabel(data.label ?? null);
      setCredits(data.creditsRemaining ?? null);
      setMonthlyCredits(data.monthlyCredits ?? null);
    } catch {
      /* ignore — mode gating just stays permissive at "free" */
    }
  }, [getToken]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { tier, tierLabel, credits, monthlyCredits, refresh };
}
