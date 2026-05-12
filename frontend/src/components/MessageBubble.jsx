import styles from "./MessageBubble.module.css";

export function TypingIndicator() {
  return (
    <div className={`${styles.bubble} ${styles.ai} ${styles.typing}`}>
      <span className={styles.dot} />
      <span className={styles.dot} />
      <span className={styles.dot} />
    </div>
  );
}

export default function MessageBubble({ message }) {
  const { role, content, sources } = message;
  const isUser = role === "user";

  return (
    <div className={`${styles.wrapper} ${isUser ? styles.userWrapper : styles.aiWrapper} fade-in`}>
      {!isUser && (
        <div className={styles.avatar}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2a10 10 0 1 0 0 20A10 10 0 0 0 12 2zm0 4a3 3 0 1 1 0 6 3 3 0 0 1 0-6zm0 14a8 8 0 0 1-6-2.7c.3-1.9 3-3.3 6-3.3s5.7 1.4 6 3.3A8 8 0 0 1 12 20z"/>
          </svg>
        </div>
      )}

      <div className={`${styles.bubble} ${isUser ? styles.user : styles.ai}`}>
        <p className={styles.text}>{content}</p>

        {/* Source citations */}
        {!isUser && sources && sources.length > 0 && (
          <details className={styles.sources}>
            <summary className={styles.sourcesSummary}>
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
              {sources.length} source{sources.length > 1 ? "s" : ""}
            </summary>
            <div className={styles.sourcesList}>
              {sources.map((src, i) => (
                <div key={i} className={styles.sourceItem}>
                  {src.page && (
                    <span className={styles.sourcePage}>p. {src.page}</span>
                  )}
                  <span className={styles.sourceChunk}>{src.chunk}</span>
                </div>
              ))}
            </div>
          </details>
        )}
      </div>
    </div>
  );
}
