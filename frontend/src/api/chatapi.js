import api from "./api";

/**
 * Send a question and get a full answer.
 * @param {{ question: string, file_id?: string }} payload
 * @returns {Promise<{ answer: string }>}
 */
export async function askQuestion(payload) {
  const { data } = await api.post("/chat/", payload);
  return data;
}

/**
 * Stream response using SSE endpoint.
 * Falls back gracefully if stream fails.
 *
 * @param {{ question: string, file_id?: string }} payload
 * @param {{
 *   onToken: (t: string) => void,
 *   onDone: () => void,
 *   onError: (e: Error) => void
 * }} callbacks
 */
export async function askQuestionStream(
  payload,
  { onToken, onDone, onError }
) {
  const baseURL =
    import.meta.env.VITE_API_URL ||
    "http://127.0.0.1:8000";

  try {
    const res = await fetch(
      `${baseURL}/chat/stream/`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      }
    );

    if (!res.ok) {
      throw new Error(
        `Server error: ${res.status}`
      );
    }

    const reader = res.body.getReader();

    const decoder = new TextDecoder();

    while (true) {

      const {
        done,
        value,
      } = await reader.read();

      if (done) break;

      const text = decoder.decode(
        value,
        { stream: true }
      );

      const lines = text.split("\n");

      for (const line of lines) {

        if (
          line.startsWith("data: ")
        ) {

          const token = line.replace(
            "data: ",
            ""
          );

          if (token === "[DONE]") {
            onDone();
            return;
          }

          onToken(token);
        }
      }
    }

    onDone();

  } catch (err) {

    console.error(
      "Streaming error:",
      err
    );

    onError(err);
  }
}

/**
 * Get document summary.
 * @param {string} fileId
 * @returns {Promise<{ summary: string }>}
 */
export async function getSummary(fileId) {

  const { data } = await api.get(
    `/summary/${fileId}`
  );

  return data;
}