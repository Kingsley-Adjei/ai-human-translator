import { MOCK_SESSION_LINES } from "@/data/content";

/**
 * Frontend-only stand-in until the backend translation API is wired.
 * Backend team: replace this with your fetch/WebSocket call.
 */
export async function mockTranslate(transcript, turn) {
  await new Promise((resolve) => setTimeout(resolve, 900));

  const sample = MOCK_SESSION_LINES[turn];
  const text = transcript.trim();

  if (!text) {
    return { original: sample.original, translated: sample.translated };
  }

  return {
    original: text,
    translated: sample.translated,
  };
}
