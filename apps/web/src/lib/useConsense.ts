"use client";

import { useCallback, useRef, useState } from "react";
import { streamAsk } from "@consense/core/client";
import type { AskEvent, Mode, ModelId, PanelAnswer, Verdict } from "@consense/core";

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

const initial: ConsenseState = {
  status: "idle",
  panel: {},
  order: [],
  answers: {},
};

/** Owns the live ask lifecycle: opens the SSE stream and reduces its events. */
export function useConsense() {
  const [state, setState] = useState<ConsenseState>(initial);
  const cancelRef = useRef<(() => void) | null>(null);

  const reset = useCallback(() => {
    cancelRef.current?.();
    setState(initial);
  }, []);

  const ask = useCallback(
    (
      question: string,
      mode: Mode,
      modelIds?: ModelId[],
      parentRunId?: string,
      imageUrls?: string[]
    ) => {
      cancelRef.current?.();
      setState({ ...initial, status: "running" });

      cancelRef.current = streamAsk(
        "",
        { question, mode, modelIds, parentRunId, imageUrls },
        {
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
                    panel: {
                      ...s.panel,
                      [e.answer.modelId]: e.answer.failed ? "failed" : "done",
                    },
                    answers: { ...s.answers, [e.answer.modelId]: e.answer },
                  };
                case "synthesizing":
                  return { ...s, status: "synthesizing" };
                case "verdict":
                  // Credits changed server-side — nudge the header to refresh.
                  if (typeof window !== "undefined")
                    window.dispatchEvent(new Event("consense:refresh"));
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
    []
  );

  return { state, ask, reset };
}
