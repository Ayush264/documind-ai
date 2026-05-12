import { useCallback, useState } from "react";
import { uploadFile } from "../api/uploadApi";
import styles from "./UploadBox.module.css";

export default function UploadBox({ onUploaded, compact = false }) {
  const [isDragging, setIsDragging] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("idle"); // idle | uploading | success | error
  const [errorMsg, setErrorMsg] = useState("");

  const processFile = useCallback(
    async (file) => {
      if (!file || file.type !== "application/pdf") {
        setErrorMsg("Please upload a PDF file.");
        setStatus("error");
        return;
      }

      setStatus("uploading");
      setProgress(0);
      setErrorMsg("");

      try {
        const result = await uploadFile(file, setProgress);
        setStatus("success");
        setTimeout(() => {
          setStatus("idle");
          setProgress(0);
        }, 1800);
        onUploaded?.(result);
      } catch (err) {
        setErrorMsg(err?.response?.data?.detail || "Upload failed. Try again.");
        setStatus("error");
      }
    },
    [onUploaded]
  );

  const onDrop = useCallback(
    (e) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      processFile(file);
    },
    [processFile]
  );

  const onInputChange = (e) => processFile(e.target.files[0]);

  return (
    <div
      className={`${styles.box} ${compact ? styles.compact : ""} ${isDragging ? styles.dragging : ""} ${styles[status]}`}
      onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={onDrop}
    >
      <label className={styles.label} htmlFor="pdf-upload">
        {status === "uploading" ? (
          <div className={styles.uploadingState}>
            <div className={styles.progressTrack}>
              <div className={styles.progressBar} style={{ width: `${progress}%` }} />
            </div>
            <span className={styles.progressText}>{progress}%</span>
          </div>
        ) : status === "success" ? (
          <div className={styles.successState}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
            <span>Uploaded!</span>
          </div>
        ) : status === "error" ? (
          <div className={styles.errorState}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
            <span>{errorMsg}</span>
            <button className={styles.retryBtn} onClick={() => setStatus("idle")}>Retry</button>
          </div>
        ) : (
          <div className={styles.idleState}>
            {!compact && (
              <div className={styles.iconWrap}>
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                  <polyline points="17 8 12 3 7 8"/>
                  <line x1="12" y1="3" x2="12" y2="15"/>
                </svg>
              </div>
            )}
            <div className={styles.idleText}>
              <span className={styles.primary}>
                {isDragging ? "Drop PDF here" : compact ? "Drop PDF or click to browse" : "Drop your PDF here"}
              </span>
              {!compact && <span className={styles.secondary}>or click to browse</span>}
            </div>
          </div>
        )}
      </label>

      <input
        id="pdf-upload"
        type="file"
        accept="application/pdf"
        className={styles.input}
        onChange={onInputChange}
        disabled={status === "uploading"}
      />
    </div>
  );
}
