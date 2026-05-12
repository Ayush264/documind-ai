import { useEffect, useRef, useState } from "react";
import { useAppStore } from "../store/appStore";
import { askQuestionStream, askQuestion, getSummary } from "../api/chatApi";
import MessageBubble, { TypingIndicator } from "./MessageBubble";
import UploadBox from "./UploadBox";
import styles from "./ChatBox.module.css";

const SUGGESTED = [
  "Summarize this document",
  "What are the key points?",
  "List the main topics covered",
  "What conclusions does it draw?",
];

export default function ChatBox() {
  const { activeFileId, getActiveDocument, getMessages, addMessage, updateLastMessage, clearSession } =
    useAppStore();

  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [summary, setSummary] = useState(null);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);
  const activeDoc = getActiveDocument();
  const messages = activeFileId ? getMessages(activeFileId) : [];

  // Auto-scroll on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isStreaming]);

  // Focus input when doc selected
  useEffect(() => {
    if (activeFileId) inputRef.current?.focus();
    setSummary(null);
  }, [activeFileId]);

  const sendMessage = async (text) => {
    const question = (text || input).trim();
    if (!question || !activeFileId || isStreaming) return;
    setInput("");

    // Add user message
    addMessage(activeFileId, {
      id: Date.now().toString(),
      role: "user",
      content: question,
      timestamp: new Date().toISOString(),
    });

    // Add placeholder assistant message
    const aiId = Date.now().toString() + "-ai";
    addMessage(activeFileId, {
      id: aiId,
      role: "assistant",
      content: "",
      timestamp: new Date().toISOString(),
    });

    setIsStreaming(true);
    let accumulated = "";

    try {
      // Try streaming first; fall back to non-streaming
      await askQuestionStream(
        { question, file_id: activeFileId },
        {
          onToken: (token) => {
            accumulated += token;
            updateLastMessage(activeFileId, { content: accumulated });
          },
          onDone: () => setIsStreaming(false),
          onError: async () => {
            // Fallback: non-streaming
            try {
              const result = await askQuestion({ question, file_id: activeFileId });
              updateLastMessage(activeFileId, {
                content: result.answer,
                sources: result.sources,
              });
            } catch {
              updateLastMessage(activeFileId, {
                content: "Sorry, something went wrong. Please try again.",
              });
            }
            setIsStreaming(false);
          },
        }
      );
    } catch {
      setIsStreaming(false);
    }
  };

  const handleSummarize = async () => {
    if (!activeFileId || summaryLoading) return;
    setSummaryLoading(true);
    try {
      const { summary: s } = await getSummary(activeFileId);
      setSummary(s);
    } catch {
      setSummary("Could not generate summary.");
    } finally {
      setSummaryLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // ── No file selected ───────────────────────────────────────────────────
  if (!activeFileId) {
    return (
      <div className={styles.empty}>
        <div className={styles.emptyInner}>
          <div className={styles.emptyIcon}>
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
            </svg>
          </div>
          <h2>Start a conversation</h2>
          <p>Upload a PDF and select it from the sidebar, then ask anything about it.</p>
          <div className={styles.uploadWrap}>
            <UploadBox
              onUploaded={(doc) => {
                useAppStore.getState().addDocument(doc);
                useAppStore.getState().setActiveFile(doc.file_id);
              }}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.chatBox}>
      {/* Toolbar */}
      <div className={styles.toolbar}>
        <button
          className={styles.toolBtn}
          onClick={handleSummarize}
          disabled={summaryLoading}
          title="Summarize document"
        >
          {summaryLoading
            ? <span className={styles.btnSpinner} />
            : <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="21" y1="10" x2="3" y2="10"/><line x1="21" y1="6" x2="3" y2="6"/>
                <line x1="21" y1="14" x2="3" y2="14"/><line x1="21" y1="18" x2="11" y2="18"/>
              </svg>
          }
          Summarize
        </button>

        {messages.length > 0 && (
          <button
            className={styles.toolBtn}
            onClick={() => { clearSession(activeFileId); setSummary(null); }}
            title="Clear chat"
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/>
            </svg>
            Clear
          </button>
        )}
      </div>

      {/* Summary banner */}
      {summary && (
        <div className={`${styles.summaryBanner} fade-in`}>
          <div className={styles.summaryHead}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/>
              <line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
            Summary
          </div>
          <p>{summary}</p>
          <button className={styles.closeSummary} onClick={() => setSummary(null)}>×</button>
        </div>
      )}

      {/* Messages */}
      <div className={styles.messages}>
        {messages.length === 0 && (
          <div className={`${styles.welcome} fade-in`}>
            <p className={styles.welcomeTitle}>
              Chatting with <strong>{activeDoc?.filename}</strong>
            </p>
            <p className={styles.welcomeSub}>Try one of these to get started:</p>
            <div className={styles.suggestions}>
              {SUGGESTED.map((s) => (
                <button key={s} className={styles.suggestion} onClick={() => sendMessage(s)}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg) => (
          msg.role === "assistant" && msg.content === "" && isStreaming
            ? <TypingIndicator key={msg.id} />
            : <MessageBubble key={msg.id} message={msg} />
        ))}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className={styles.inputRow}>
        <textarea
          ref={inputRef}
          className={styles.textarea}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask anything about this document…"
          rows={1}
          disabled={isStreaming}
        />
        <button
          className={styles.sendBtn}
          onClick={() => sendMessage()}
          disabled={!input.trim() || isStreaming}
          title="Send (Enter)"
        >
          {isStreaming
            ? <span className={styles.btnSpinner} />
            : <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
              </svg>
          }
        </button>
      </div>
    </div>
  );
}
