/** BCP-47 tags for browser Speech Recognition / Synthesis. Best-effort for Ghanaian tongues. */
export const SPEECH_LANG = {
  twi: "ak-GH",
  ga: "en-GH",
  ewe: "ee-GH",
  hausa: "ha-GH",
  dagbani: "en-GH",
  fante: "ak-GH",
  nzema: "ak-GH",
};

export function speechLangFor(code) {
  return SPEECH_LANG[code] || "en-GH";
}
