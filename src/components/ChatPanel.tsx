import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { MessageSquare, RotateCcw, Send, X } from "lucide-react";
import { ApiClientError, streamFollowUpChat } from "../lib/api";
import type { ChatTurn, ExplanationLevel } from "../types/concept";

interface ChatPanelProps {
  concept: string;
  level: ExplanationLevel;
  isOpen: boolean;
  onClose: () => void;
}

const MAX_MESSAGE_CHARS = 500;

export function ChatPanel({ concept, level, isOpen, onClose }: ChatPanelProps) {
  const [messages, setMessages] = useState<ChatTurn[]>([]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastFailedMessage, setLastFailedMessage] = useState<string | null>(null);

  const listEndRef = useRef<HTMLDivElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  // Clear chat when concept or level changes
  useEffect(() => {
    abortRef.current?.abort();
    setMessages([]);
    setInput("");
    setError(null);
    setLastFailedMessage(null);
    setIsStreaming(false);
  }, [concept, level]);

  // Close mobile drawer on Escape
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isStreaming]);

  if (!isOpen) {
    return null;
  }

  const sendQuestion = async (rawQuestion: string, historyToUse: ChatTurn[]) => {
    const trimmed = rawQuestion.trim();
    if (!trimmed || isStreaming) {
      return;
    }
    if (trimmed.length > MAX_MESSAGE_CHARS) {
      setError(`Follow-up questions must be ${MAX_MESSAGE_CHARS} characters or fewer.`);
      return;
    }

    setError(null);
    setLastFailedMessage(null);
    setInput("");

    const userTurn: ChatTurn = { role: "user", text: trimmed };
    const placeholderReply: ChatTurn = { role: "model", text: "" };

    setMessages([...historyToUse, userTurn, placeholderReply]);
    setIsStreaming(true);

    const controller = new AbortController();
    abortRef.current = controller;

    let accumulated = "";
    try {
      await streamFollowUpChat({
        concept,
        level,
        history: historyToUse,
        message: trimmed,
        signal: controller.signal,
        onChunk: (chunkText) => {
          accumulated += chunkText;
          setMessages([...historyToUse, userTurn, { role: "model", text: accumulated }]);
        },
      });
    } catch (err) {
      if (controller.signal.aborted) {
        return;
      }
      const message =
        err instanceof ApiClientError
          ? err.message
          : "Unable to stream a reply right now. Please try again.";
      setError(message);
      setLastFailedMessage(trimmed);
      setMessages(historyToUse);
    } finally {
      setIsStreaming(false);
      abortRef.current = null;
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendQuestion(input, messages);
  };

  const starterQuestions = [
    `Can you give me a concrete example of ${concept}?`,
    `Why does ${concept} matter in modern AI?`,
    `What is the biggest limitation of ${concept}?`,
  ];

  const panelBody = (
    <div className="flex h-full flex-col overflow-hidden rounded-t-2xl border border-slate-200 bg-white shadow-lg lg:rounded-2xl dark:border-slate-800 dark:bg-[#0E1528]">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-3.5 dark:border-slate-800">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4 shrink-0 text-violet-700 dark:text-cyan-400" aria-hidden="true" />
            <h2 className="font-display text-sm font-semibold text-slate-900 truncate dark:text-white">
              Ask a follow-up
            </h2>
          </div>
          <p className="mt-0.5 text-xs text-slate-500 truncate dark:text-slate-400">
            {concept} · <span className="capitalize">{level}</span>
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close follow-up panel"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Message List */}
      <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
        {messages.length === 0 ? (
          <div className="space-y-4 py-2">
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Curious about a specific detail or edge case in{" "}
              <strong className="font-semibold text-slate-900 dark:text-white">{concept}</strong>?
              Ask anything AI-related below.
            </p>
            <div className="space-y-2">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Suggested questions
              </p>
              {starterQuestions.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => void sendQuestion(q, [])}
                  className="block w-full rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5 text-left text-xs leading-relaxed text-slate-700 transition-colors hover:border-violet-400 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-300 dark:hover:border-cyan-500/70 dark:hover:bg-slate-900"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((turn, idx) => {
            const isUser = turn.role === "user";
            const isLastStreaming = isStreaming && idx === messages.length - 1 && !isUser;
            return (
              <div
                key={idx}
                className={`flex ${isUser ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                    isUser
                      ? "bg-violet-600 text-white"
                      : "border border-slate-200 bg-slate-50 text-slate-800 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-200"
                  }`}
                >
                  {turn.text || (isLastStreaming ? "Thinking..." : "")}
                </div>
              </div>
            );
          })
        )}

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-200"
          >
            <p>{error}</p>
            {lastFailedMessage && (
              <button
                type="button"
                onClick={() => void sendQuestion(lastFailedMessage, messages)}
                className="mt-2 inline-flex items-center gap-1.5 font-semibold underline hover:no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 rounded"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Retry message</span>
              </button>
            )}
          </div>
        )}

        <div ref={listEndRef} />
      </div>

      {/* Composer */}
      <form
        onSubmit={handleSubmit}
        className="border-t border-slate-200 p-3 dark:border-slate-800"
      >
        <div className="flex items-end gap-2">
          <div className="flex-1">
            <label htmlFor="chat-followup-input" className="sr-only">
              Ask a follow-up question
            </label>
            <input
              id="chat-followup-input"
              type="text"
              value={input}
              maxLength={MAX_MESSAGE_CHARS}
              disabled={isStreaming}
              onChange={(e) => {
                setInput(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Ask a follow-up question..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-500 focus:bg-white focus:outline-none disabled:opacity-60 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-cyan-400"
            />
          </div>
          <button
            type="submit"
            disabled={isStreaming || input.trim().length === 0}
            aria-label="Send follow-up question"
            className="inline-flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl bg-violet-600 text-white transition-colors hover:bg-violet-500 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <div className="mt-1.5 flex items-center justify-between px-1 text-[11px] text-slate-400 dark:text-slate-500">
          <span>Stays focused on AI topics</span>
          <span className="font-mono tabular-nums">
            {input.length}/{MAX_MESSAGE_CHARS}
          </span>
        </div>
      </form>
    </div>
  );

  return (
    <>
      {/* Desktop docked side panel */}
      <aside
        aria-label="Follow-up Q&A side panel"
        className="hidden lg:block lg:sticky lg:top-20 lg:h-[calc(100vh-6.5rem)]"
      >
        {panelBody}
      </aside>

      {/* Mobile & tablet bottom sheet */}
      <div className="fixed inset-0 z-50 flex flex-col justify-end lg:hidden">
        <div
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
          onClick={onClose}
          aria-hidden="true"
        />
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Ask a follow-up"
          className="relative z-10 h-[78vh] w-full"
        >
          {panelBody}
        </div>
      </div>
    </>
  );
}
