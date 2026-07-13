import type { AskEvent, AskRequest, Run } from "./types";

/**
 * Cross-platform client used by BOTH the web UI and the Expo mobile app. Uses
 * XMLHttpRequest (available in browsers and React Native) with incremental
 * `onprogress` reads to consume the SSE stream, so one implementation serves
 * both surfaces.
 */

export interface AskHandlers {
  onEvent: (e: AskEvent) => void;
  onError?: (err: Error) => void;
  onDone?: () => void;
  /**
   * Bearer token to attach (a Clerk session JWT). The mobile app has no
   * cookie jar shared with the web backend, so it authenticates every request
   * this way; the web app omits it and relies on Clerk's session cookie.
   */
  token?: string;
}

/** Start an ask; returns a cancel function. */
export function streamAsk(baseUrl: string, req: AskRequest, h: AskHandlers): () => void {
  const xhr = new XMLHttpRequest();
  xhr.open("POST", `${baseUrl}/api/ask`);
  xhr.setRequestHeader("content-type", "application/json");
  xhr.setRequestHeader("accept", "text/event-stream");
  if (h.token) xhr.setRequestHeader("authorization", `Bearer ${h.token}`);

  let offset = 0;
  let buffer = "";

  const flush = () => {
    let idx: number;
    while ((idx = buffer.indexOf("\n\n")) !== -1) {
      const frame = buffer.slice(0, idx);
      buffer = buffer.slice(idx + 2);
      const line = frame.split("\n").find((l) => l.startsWith("data:"));
      if (!line) continue;
      const payload = line.slice(5).trim();
      if (!payload) continue;
      try {
        h.onEvent(JSON.parse(payload) as AskEvent);
      } catch {
        /* ignore malformed frame */
      }
    }
  };

  xhr.onprogress = () => {
    buffer += xhr.responseText.slice(offset);
    offset = xhr.responseText.length;
    flush();
  };
  xhr.onload = () => {
    if (xhr.status >= 400) {
      let message = `Request failed (${xhr.status})`;
      let code: string | undefined;
      try {
        const body = JSON.parse(xhr.responseText) as { error?: string; code?: string };
        if (body.error) message = body.error;
        code = body.code;
      } catch {
        /* non-JSON error body */
      }
      const err = new Error(message) as Error & { code?: string; status?: number };
      err.code = code;
      err.status = xhr.status;
      h.onError?.(err);
      return;
    }
    buffer += xhr.responseText.slice(offset);
    offset = xhr.responseText.length;
    flush();
    h.onDone?.();
  };
  xhr.onerror = () => h.onError?.(new Error("network error"));

  xhr.send(JSON.stringify(req));
  return () => xhr.abort();
}

function authHeaders(token?: string): Record<string, string> {
  return token ? { authorization: `Bearer ${token}` } : {};
}

export async function fetchRun(baseUrl: string, id: string, token?: string): Promise<Run | null> {
  const res = await fetch(`${baseUrl}/api/runs/${id}`, { headers: authHeaders(token) });
  if (!res.ok) return null;
  return (await res.json()) as Run;
}

export async function fetchHistory(baseUrl: string, token?: string): Promise<Run[]> {
  const res = await fetch(`${baseUrl}/api/runs`, { headers: authHeaders(token) });
  if (!res.ok) return [];
  return (await res.json()) as Run[];
}
