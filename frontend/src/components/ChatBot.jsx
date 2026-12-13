import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { streamSSE } from "../api/stream";
import { useAuthStore } from "../store/useAuthStore";
import { useFilterStore } from "../store/useFilterStore";
import { useJob } from "../api/hooks/useJobs";

const STARTERS = [
  "How do I tailor my resume for this kind of role?",
  "What should I prepare for the interview?",
  "Which skills should I learn next?",
];

export default function ChatBot() {
  const user = useAuthStore((s) => s.user);
  const { chatOpen, setChatOpen, chatJobId } = useFilterStore();
  const { data: job } = useJob(chatOpen ? chatJobId : null);

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const bottomRef = useRef(null);
  const abortRef = useRef(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ block: "end" }); }, [messages, chatOpen]);
  useEffect(() => () => abortRef.current?.abort(), []);
  useEffect(() => { if (!user) setMessages([]); }, [user]);

  if (!user) return null;

  const send = async (content) => {
    const text = content.trim();
    if (!text || busy) return;
    const history = [...messages, { role: "user", content: text }];
    setMessages([...history, { role: "assistant", content: "" }]);
    setInput("");
    setBusy(true);
    const c = new AbortController();
    abortRef.current = c;
    try {
      await streamSSE("/ai/chat", {
        method: "POST",
        body: { messages: history.filter((m) => !m.error).map(({ role, content }) => ({ role, content })), ...(chatJobId ? { jobId: chatJobId } : {}) },
        signal: c.signal,
        onText: (t) =>
          setMessages((m) => {
            const copy = m.slice();
            copy[copy.length - 1] = { role: "assistant", content: copy[copy.length - 1].content + t };
            return copy;
          }),
      });
    } catch (e) {
      if (e.name !== "AbortError") {
        setMessages((m) => {
          const copy = m.slice();
          copy[copy.length - 1] = { role: "assistant", content: `**Couldn't get a reply.** ${e.message}`, error: true };
          return copy;
        });
      }
    } finally {
      setBusy(false);
    }
  };

  if (!chatOpen) {
    return (
      <button
        onClick={() => setChatOpen(true)}
        className="btn btn-primary fixed bottom-5 right-5 z-50 rounded-full px-5 py-3 shadow-lg"
      >
        Ask career coach
      </button>
    );
  }

  return (
    <aside
      className="fixed bottom-4 right-4 z-50 flex h-[34rem] max-h-[calc(100vh-2rem)] w-[min(26rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-ink bg-white shadow-2xl"
      aria-label="Career coach chat"
    >
      <header className="flex items-start justify-between gap-3 border-b border-line bg-ink px-4 py-3 text-white">
        <div className="min-w-0">
          <h2 className="text-base font-bold">Career coach</h2>
          <p className="truncate text-xs text-white/70">
            {chatJobId ? `Using the posting${job ? `: ${job.title}` : ""}` : "General career advice"}
          </p>
        </div>
        <div className="flex gap-1">
          {messages.length > 0 && (
            <button className="rounded px-2 py-1 text-xs text-white/80 hover:bg-white/10" onClick={() => { abortRef.current?.abort(); setMessages([]); setBusy(false); }}>
              Clear
            </button>
          )}
          <button className="rounded px-2 py-1 text-lg leading-none text-white/80 hover:bg-white/10" onClick={() => setChatOpen(false)} aria-label="Close chat">×</button>
        </div>
      </header>

      <div className="flex-1 space-y-3 overflow-y-auto bg-paper p-4">
        {messages.length === 0 && (
          <div>
            <p className="text-sm text-muted">Ask about resumes, interviews, career moves or the job you're viewing.</p>
            <div className="mt-3 flex flex-col gap-2">
              {STARTERS.map((s) => (
                <button key={s} className="rounded-lg border border-line bg-white px-3 py-2 text-left text-sm hover:border-signal" onClick={() => send(s)}>{s}</button>
              ))}
            </div>
          </div>
        )}
        {messages.map((m, i) =>
          m.role === "user" ? (
            <div key={i} className="ml-8 rounded-xl rounded-br-sm bg-signal px-3 py-2 text-sm text-white">{m.content}</div>
          ) : (
            <div key={i} className={`mr-8 rounded-xl rounded-bl-sm border bg-white px-3 py-2 ${m.error ? "border-danger/30" : "border-line"} ${busy && i === messages.length - 1 ? "caret" : ""}`}>
              <div className="md">{m.content ? <ReactMarkdown>{m.content}</ReactMarkdown> : <span className="text-muted">Thinking…</span>}</div>
            </div>
          )
        )}
        <div ref={bottomRef} />
      </div>

      <form
        onSubmit={(e) => { e.preventDefault(); send(input); }}
        className="flex items-end gap-2 border-t border-line bg-white p-3"
      >
        <label htmlFor="chat-input" className="sr-only">Message</label>
        <textarea
          id="chat-input"
          className="input max-h-28 min-h-[2.5rem] resize-none"
          rows={1}
          value={input}
          placeholder="Type a question"
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); } }}
        />
        {busy ? (
          <button type="button" className="btn btn-ghost" onClick={() => abortRef.current?.abort()}>Stop</button>
        ) : (
          <button className="btn btn-primary" disabled={!input.trim()}>Send</button>
        )}
      </form>
    </aside>
  );
}
