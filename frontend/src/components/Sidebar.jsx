import { useEffect, useRef, useState } from "react";
import { useAppStore } from "../store/appStore";
import { listFiles, deleteFile } from "../api/uploadApi";
import UploadBox from "./UploadBox";
import styles from "./Sidebar.module.css";

export default function Sidebar() {
  const { documents, setDocuments, removeDocument, activeFileId, setActiveFile, sidebarOpen } =
    useAppStore();
  const [showUpload, setShowUpload] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  // Load files on mount
  useEffect(() => {
    listFiles()
      .then(setDocuments)
      .catch(() => {}); // backend may not have /files yet — silent fail
  }, []);

  const handleDelete = async (e, fileId) => {
    e.stopPropagation();
    setDeletingId(fileId);
    try {
      await deleteFile(fileId);
      removeDocument(fileId);
    } catch {
      // ignore
    } finally {
      setDeletingId(null);
    }
  };

  const handleUploaded = (doc) => {
    useAppStore.getState().addDocument(doc);
    setActiveFile(doc.file_id);
    setShowUpload(false);
  };

  return (
    <aside className={`${styles.sidebar} ${sidebarOpen ? styles.open : styles.closed}`}>
      <div className={styles.inner}>
        {/* Header */}
        <div className={styles.head}>
          <span className={styles.headLabel}>Documents</span>
          <button
            className={styles.newBtn}
            onClick={() => setShowUpload((v) => !v)}
            title="Upload new document"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            New
          </button>
        </div>

        {/* Upload panel */}
        {showUpload && (
          <div className={`${styles.uploadWrap} fade-in`}>
            <UploadBox onUploaded={handleUploaded} compact />
          </div>
        )}

        {/* File list */}
        <nav className={styles.fileList}>
          {documents.length === 0 && !showUpload && (
            <div className={styles.empty}>
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
              </svg>
              <p>No documents yet</p>
              <button onClick={() => setShowUpload(true)}>Upload your first PDF</button>
            </div>
          )}

          {documents.map((doc) => (
            <button
              key={doc.file_id}
              className={`${styles.fileItem} ${activeFileId === doc.file_id ? styles.active : ""}`}
              onClick={() => setActiveFile(doc.file_id)}
            >
              <svg className={styles.fileIcon} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
              </svg>
              <span className={`${styles.fileName} truncate`}>{doc.filename}</span>
              {doc.chunks && (
                <span className={styles.chunkBadge}>{doc.chunks}</span>
              )}
              <button
                className={styles.deleteBtn}
                onClick={(e) => handleDelete(e, doc.file_id)}
                disabled={deletingId === doc.file_id}
                title="Remove"
              >
                {deletingId === doc.file_id ? (
                  <span className={styles.spinner} />
                ) : (
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                  </svg>
                )}
              </button>
            </button>
          ))}
        </nav>
      </div>
    </aside>
  );
}
