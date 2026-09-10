import { useCallback, useRef, useState } from "react";
import { streamAsk } from "@consense/core/client";
import type { AskEvent, Mode, ModelId, PanelAnswer, Verdict } from "@consense/core";
import { API_BASE_URL } from "./config";

export type PanelState = "waiting" | "thinking" | "done" | "failed";

export interface ConsenseState {
  runId?: string;
  status: "idle" | "running" | "synthesizing" | "complete" | "error";
  panel: Record<ModelId, PanelState>;
  order: ModelId[];
  answers: Record<ModelId, PanelAnswer>;
  verdict?: Verdict;
  error?: string;
  errorCode?: string;
}

const initial: ConsenseState = { status: "idle", panel: {}, order: [], answers: {} };

/**
 * Same reducer as the web hook — the streaming client (@consense/core/client)
 * is cross-platform, so the mobile app drives the identical event protocol.
 * `getToken` fetches a fresh Clerk session JWT per request (mobile has no
 * cookie jar shared with the backend, so every call authenticates via Bearer
 * token instead — see App.tsx / MainAppWithAuth.tsx).
 */
export function useConsense(getToken?: () => Promise<string | null>) {
  const [state, setState] = useState<ConsenseState>(initial);
  const cancelRef = useRef<(() => void) | null>(null);

  const reset = useCallback(() => {
    cancelRef.current?.();
    setState(initial);
  }, []);

  const ask = useCallback(
    async (question: string, mode: Mode, parentRunId?: string, imageUrls?: string[]) => {
      cancelRef.current?.();
      setState({ ...initial, status: "running" });

      const token = (await getToken?.()) ?? undefined;

      cancelRef.current = streamAsk(
        API_BASE_URL,
        { question, mode, parentRunId, imageUrls },
        {
          token,
          onEvent: (e: AskEvent) =>
            setState((s) => {
              switch (e.type) {
                case "run_started":
                  return {
                    ...s,
                    runId: e.runId,
                    order: e.modelIds,
                    panel: Object.fromEntries(e.modelIds.map((m) => [m, "waiting"])),
                  };
                case "model_started":
                  return { ...s, panel: { ...s.panel, [e.modelId]: "thinking" } };
                case "model_done":
                  return {
                    ...s,
                    panel: { ...s.panel, [e.answer.modelId]: e.answer.failed ? "failed" : "done" },
                    answers: { ...s.answers, [e.answer.modelId]: e.answer },
                  };
                case "synthesizing":
                  return { ...s, status: "synthesizing" };
                case "verdict":
                  return { ...s, status: "complete", verdict: e.verdict };
                case "error":
                  return { ...s, status: "error", error: e.message };
                default:
                  return s;
              }
            }),
          onError: (err) =>
            setState((s) => ({
              ...s,
              status: "error",
              error: err.message,
              errorCode: (err as Error & { code?: string }).code,
            })),
        }
      );
    },
    [getToken]
  );

  return { state, ask, reset };
}
