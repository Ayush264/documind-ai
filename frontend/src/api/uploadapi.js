import api from "./api";

/**
 * Upload a PDF file.
 * @param {File} file
 * @param {(pct: number) => void} onProgress
 * @returns {Promise<{ file_id: string, filename: string, chunks: number }>}
 */
export async function uploadFile(file, onProgress) {
  const form = new FormData();
  form.append("file", file);

  const { data } = await api.post("/upload/", form, {
    headers: { "Content-Type": "multipart/form-data" },
    onUploadProgress: (e) => {
      if (onProgress && e.total) {
        onProgress(Math.round((e.loaded * 100) / e.total));
      }
    },
  });

  return data;
}

/**
 * List all uploaded documents.
 * @returns {Promise<Array<{ file_id: string, filename: string, uploaded_at: string }>>}
 */
export async function listFiles() {
  const { data } = await api.get("/upload/files");
  return data;
}

/**
 * Delete a document by ID.
 * @param {string} fileId
 */
export async function deleteFile(fileId) {
  await api.delete(`/upload/files/${fileId}`);
}
