import { useCallback, useEffect, useRef, useState } from "react";
import { API_BASE } from "./axios";

/*
 * The backend (groq.service.js) writes raw text as:  `data: ${token}\n\n`
 * Tokens can contain newlines (markdown lists, paragraphs), so a plain SSE parser would
 * lose them. An event therefore ends only at "\n\ndata:"; any other newlines belong to the text.
 * The stream ends with `data: [DONE]`; a failure mid-stream is sent as `data: Error: ...`.
 */
const BOUNDARY = "\n\ndata:";
const stripPrefix = (evt) => evt.replace(/^data: ?/, "");

export async function streamSSE(path, { method = "GET", body, signal, onText }) {
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    credentials: "include",
    headers: { "Content-Type": "application/json", Accept: "text/event-stream" },
    body: body ? JSON.stringify(body) : undefined,
    signal,
  });

  if (!res.ok) {
    let msg = `Request failed (${res.status})`;
    try {
      const j = await res.json();
      msg = j.message ?? j.error ?? msg;
    } catch { /* not JSON */ }
    throw new Error(msg);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  const emit = (text) => {
    if (text && text !== "[DONE]") onText(text);
  };

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true }).replace(/\r\n/g, "\n");

    let idx;
    while ((idx = buffer.indexOf(BOUNDARY)) !== -1) {
      const evt = buffer.slice(0, idx);
      buffer = buffer.slice(idx + 2); // keep the next "data:" at the start
      emit(stripPrefix(evt));
    }
  }

  // Last event: drop the single trailing "\n\n" terminator.
  const last = stripPrefix(buffer).replace(/\n\n$/, "");
  if (last.startsWith("Error: ")) throw new Error(last.slice(7));
  emit(last);
}

export function useStream() {
  const [text, setText] = useState("");
  const [status, setStatus] = useState("idle"); // idle | streaming | done | error
  const [error, setError] = useState(null);
  const ctl = useRef(null);

  const run = useCallback(async (path, opts = {}) => {
    ctl.current?.abort();
    const c = new AbortController();
    ctl.current = c;
    let acc = "";
    setText("");
    setError(null);
    setStatus("streaming");
    try {
      await streamSSE(path, {
        ...opts,
        signal: c.signal,
        onText: (t) => { acc += t; setText(acc); },
      });
      setStatus("done");
    } catch (e) {
      if (e.name === "AbortError") { setStatus("idle"); return acc; }
      setError(e.message);
      setStatus("error");
    }
    return acc;
  }, []);

  const stop = useCallback(() => ctl.current?.abort(), []);
  const reset = useCallback(() => { ctl.current?.abort(); setText(""); setStatus("idle"); setError(null); }, []);
  useEffect(() => () => ctl.current?.abort(), []);

  return { text, status, error, run, stop, reset };
}
