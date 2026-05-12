import { useAppStore } from "../store/appStore";
import styles from "./Navbar.module.css";

export default function Navbar() {
  const { toggleSidebar, sidebarOpen, getActiveDocument } = useAppStore();
  const activeDoc = getActiveDocument();

  return (
    <header className={styles.navbar}>
      <div className={styles.left}>
        <button
          className={styles.menuBtn}
          onClick={toggleSidebar}
          aria-label="Toggle sidebar"
        >
          <span className={`${styles.bar} ${sidebarOpen ? styles.open : ""}`} />
          <span className={`${styles.bar} ${sidebarOpen ? styles.open : ""}`} />
          <span className={`${styles.bar} ${sidebarOpen ? styles.open : ""}`} />
        </button>

        <div className={styles.logo}>
          <span className={styles.logoMark}>D</span>
          <span className={styles.logoText}>ocuMind</span>
        </div>
      </div>

      <div className={styles.center}>
        {activeDoc && (
          <div className={styles.activePill}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
            </svg>
            <span className="truncate">{activeDoc.filename}</span>
          </div>
        )}
      </div>

      <div className={styles.right}>
        <div className={styles.badge}>RAG · FAISS</div>
      </div>
    </header>
  );
}
