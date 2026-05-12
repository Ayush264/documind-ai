import { create } from "zustand";

export const useAppStore = create((set, get) => ({
  // ── Documents ─────────────────────────────────────────────────────────
  documents: [],          // [{ file_id, filename, uploaded_at, chunks }]
  activeFileId: null,

  setDocuments: (docs) => set({ documents: docs }),

  addDocument: (doc) =>
    set((s) => ({ documents: [doc, ...s.documents] })),

  removeDocument: (fileId) =>
    set((s) => ({
      documents: s.documents.filter((d) => d.file_id !== fileId),
      activeFileId: s.activeFileId === fileId ? null : s.activeFileId,
    })),

  setActiveFile: (fileId) => set({ activeFileId: fileId }),

  getActiveDocument: () => {
    const { documents, activeFileId } = get();
    return documents.find((d) => d.file_id === activeFileId) ?? null;
  },

  // ── Chat sessions (keyed by fileId) ──────────────────────────────────
  // sessions: { [fileId]: Message[] }
  // Message: { id, role: "user"|"assistant", content, sources?, timestamp }
  sessions: {},

  getMessages: (fileId) => get().sessions[fileId] ?? [],

  addMessage: (fileId, message) =>
    set((s) => ({
      sessions: {
        ...s.sessions,
        [fileId]: [...(s.sessions[fileId] ?? []), message],
      },
    })),

  updateLastMessage: (fileId, patch) =>
    set((s) => {
      const msgs = [...(s.sessions[fileId] ?? [])];
      if (!msgs.length) return s;
      msgs[msgs.length - 1] = { ...msgs[msgs.length - 1], ...patch };
      return { sessions: { ...s.sessions, [fileId]: msgs } };
    }),

  clearSession: (fileId) =>
    set((s) => ({
      sessions: { ...s.sessions, [fileId]: [] },
    })),

  // ── UI ────────────────────────────────────────────────────────────────
  sidebarOpen: true,
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
}));
