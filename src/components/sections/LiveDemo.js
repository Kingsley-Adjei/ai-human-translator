"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import { Mic, Volume2, Languages, Square } from "lucide-react";
import Waveform from "@/components/ui/Waveform";
import { LANGUAGES } from "@/data/languages";
import { useSession } from "@/context/SessionContext";
import { useSpeechRecognition } from "@/hooks/useSpeechRecognition";
import { useSpeech } from "@/hooks/useSpeech";
import { mockTranslate } from "@/lib/mockTranslate";
import { speechLangFor } from "@/lib/speechLang";
import { fadeUp, viewportOnce } from "@/lib/motion";
import styles from "./LiveDemo.module.css";

function langName(code) {
  return LANGUAGES.find((l) => l.code === code)?.name ?? code;
}

function MessageBubble({ label, text, placeholder, active, accent, role }) {
  return (
    <div className={`${styles.speakerPanel} ${styles[`panel_${accent}`]}`}>
      <div className={styles.speakerHead}>
        <span className={`${styles.tag} ${styles[`tag_${accent}`]}`}>{label}</span>
        {role && <span className={styles.roleHint}>{role}</span>}
      </div>
      <div className={`${styles.bubble} ${active ? styles.bubbleActive : ""}`}>
        {text ? (
          <p className={styles.text}>{text}</p>
        ) : (
          <p className={styles.placeholder}>{placeholder}</p>
        )}
        <div className={styles.bubbleFoot}>
          <Waveform active={active} color={accent} />
        </div>
      </div>
    </div>
  );
}

export default function LiveDemo() {
  const { session, patchSession, nextTurn } = useSession();
  const { speak, stop, isSpeaking } = useSpeech();

  const { active, speakerA, speakerB, turn, phase, transcript, translation } =
    session;

  const activeCode = turn === "A" ? speakerA : speakerB;
  const listenerCode = turn === "A" ? speakerB : speakerA;
  const activeLang = langName(activeCode);
  const listenerLang = langName(listenerCode);
  const recognitionLang = speechLangFor(activeCode);
  const synthesisLang = speechLangFor(listenerCode);

  const {
    liveText,
    listening,
    supported,
    error,
    start: startListening,
    stop: stopListening,
    reset: resetRecognition,
  } = useSpeechRecognition(recognitionLang);

  useEffect(() => {
    resetRecognition();
    stop();
  }, [turn, active, resetRecognition, stop]);

  const sourceText =
    phase === "listening" ? liveText : transcript || liveText;

  const handleMic = () => {
    if (phase === "idle" || phase === "ready") {
      if (listening) return;
      resetRecognition();
      patchSession({ phase: "listening", transcript: "", translation: "" });
      startListening();
      return;
    }

    if (phase === "listening") {
      const finalText = stopListening();
      patchSession({
        phase: finalText ? "ready" : "idle",
        transcript: finalText,
      });
    }
  };

  const handleTranslate = async () => {
    if (phase !== "ready" || !transcript.trim()) return;

    patchSession({ phase: "translating", translation: "" });

    // Backend team: POST transcript here; await { translated } from your API.
    const result = await mockTranslate(transcript, turn);

    patchSession({
      transcript: result.original,
      translation: result.translated,
      phase: "speaking",
    });

    speak(result.translated, synthesisLang, () => {
      nextTurn();
      resetRecognition();
    });
  };

  const canTranslate = phase === "ready" && transcript.trim().length > 0;
  const isListening = phase === "listening" && listening;
  const isBusy = phase === "translating" || phase === "speaking";

  const aIsSource = turn === "A";
  const bIsSource = turn === "B";

  return (
    <section className={`section ${styles.section}`} id="live-demo">
      <div className="container">
        <motion.div
          className={styles.header}
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
        >
          <h2 className={styles.heading}>Live Session</h2>
          <p className={styles.subheading}>
            {active
              ? `Speaker ${turn} speaks → transcript → Translate → Speaker ${
                  turn === "A" ? "B" : "A"
                } hears in ${listenerLang}`
              : "Choose languages above and tap Start Session to begin."}
          </p>
        </motion.div>

        <motion.div
          className={styles.panel}
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
        >
          {!active ? (
            <div className={styles.idleState}>
              <div className={styles.idleStep}>
                <Mic size={22} />
                <span>Speak</span>
              </div>
              <div className={styles.idleArrow}>→</div>
              <div className={styles.idleStep}>
                <Languages size={22} />
                <span>Translate</span>
              </div>
              <div className={styles.idleArrow}>→</div>
              <div className={styles.idleStep}>
                <Volume2 size={22} />
                <span>Hear</span>
              </div>
            </div>
          ) : (
            <>
              <div className={styles.speakers}>
                <MessageBubble
                  label={`${langName(speakerA)} · Speaker A`}
                  text={
                    aIsSource
                      ? sourceText
                      : turn === "B"
                        ? translation
                        : ""
                  }
                  placeholder={
                    aIsSource
                      ? isListening
                        ? "Transcribing as you speak…"
                        : "Tap the mic and start speaking"
                      : "Translation will appear here"
                  }
                  active={aIsSource ? isListening : isSpeaking && turn === "B"}
                  accent="teal"
                  role={
                    aIsSource
                      ? "Your words (transcript)"
                      : translation
                        ? `Playing in ${langName(speakerA)}`
                        : null
                  }
                />

                <div className={styles.centerCol}>
                  <button
                    type="button"
                    className={`${styles.translateBtn} ${
                      canTranslate ? styles.translateBtnReady : ""
                    } ${phase === "translating" ? styles.translateBtnBusy : ""}`}
                    disabled={!canTranslate || isBusy}
                    onClick={handleTranslate}
                    aria-label="Translate transcript"
                  >
                    <Languages size={20} />
                    <span>
                      {phase === "translating" ? "Translating…" : "Translate"}
                    </span>
                  </button>
                  <p className={styles.centerHint}>
                    {phase === "idle" && `Speaker ${turn} — tap mic to speak`}
                    {phase === "listening" && "Listening… tap mic when done"}
                    {phase === "ready" && "Press Translate when ready"}
                    {phase === "translating" && "Sending to LinguaBridge…"}
                    {phase === "speaking" &&
                      `Speaking to Speaker ${turn === "A" ? "B" : "A"}…`}
                  </p>
                </div>

                <MessageBubble
                  label={`${langName(speakerB)} · Speaker B`}
                  text={
                    bIsSource
                      ? sourceText
                      : turn === "A"
                        ? translation
                        : ""
                  }
                  placeholder={
                    bIsSource
                      ? isListening
                        ? "Transcribing as you speak…"
                        : "Tap the mic and start speaking"
                      : "Translation will appear here"
                  }
                  active={bIsSource ? isListening : isSpeaking && turn === "A"}
                  accent="gold"
                  role={
                    bIsSource
                      ? "Your words (transcript)"
                      : translation
                        ? `Playing in ${langName(speakerB)}`
                        : null
                  }
                />
              </div>

              <div className={styles.controls}>
                <button
                  type="button"
                  className={`${styles.micBtn} ${
                    isListening ? styles.micBtnActive : ""
                  }`}
                  disabled={isBusy || !supported}
                  onClick={handleMic}
                  aria-pressed={isListening}
                  aria-label={
                    isListening
                      ? "Stop speaking"
                      : `Speaker ${turn} — start speaking`
                  }
                >
                  {isListening ? <Square size={20} /> : <Mic size={20} />}
                  <span>{isListening ? "Done speaking" : "Tap to speak"}</span>
                </button>

                {!supported && (
                  <p className={styles.warn}>
                    Live transcription requires Chrome or Edge with microphone access.
                  </p>
                )}
                {error && (
                  <p className={styles.warn}>
                    Microphone error: {error}. Allow mic access and try again.
                  </p>
                )}
              </div>
            </>
          )}
        </motion.div>
      </div>
    </section>
  );
}
