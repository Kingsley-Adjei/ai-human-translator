"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export function useSpeechRecognition(langCode) {
  const [transcript, setTranscript] = useState("");
  const [interim, setInterim] = useState("");
  const [listening, setListening] = useState(false);
  const [supported, setSupported] = useState(true);
  const [error, setError] = useState(null);
  const recognitionRef = useRef(null);
  const transcriptRef = useRef("");
  const interimRef = useRef("");

  useEffect(() => {
    transcriptRef.current = transcript;
  }, [transcript]);

  useEffect(() => {
    interimRef.current = interim;
  }, [interim]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setSupported(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = langCode;

    recognition.onresult = (event) => {
      let finalChunk = "";
      let interimChunk = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        const text = result[0].transcript;
        if (result.isFinal) finalChunk += text;
        else interimChunk += text;
      }

      if (finalChunk) {
        setTranscript((prev) => `${prev}${finalChunk}`.trim());
      }
      setInterim(interimChunk);
    };

    recognition.onerror = (event) => {
      if (event.error !== "aborted") {
        setError(event.error);
      }
      setListening(false);
      setInterim("");
    };

    recognition.onend = () => {
      setListening(false);
      setInterim("");
    };

    recognitionRef.current = recognition;

    return () => {
      recognition.abort();
    };
  }, [langCode]);

  const start = useCallback(() => {
    if (!recognitionRef.current) return;
    setError(null);
    setTranscript("");
    setInterim("");
    recognitionRef.current.lang = langCode;
    try {
      recognitionRef.current.start();
      setListening(true);
    } catch {
      recognitionRef.current.stop();
      recognitionRef.current.start();
      setListening(true);
    }
  }, [langCode]);

  const stop = useCallback(() => {
    if (!recognitionRef.current) return "";

    recognitionRef.current.stop();

    const merged = `${transcriptRef.current}${
      interimRef.current ? ` ${interimRef.current}` : ""
    }`.trim();

    if (merged) {
      setTranscript(merged);
      transcriptRef.current = merged;
    }

    setInterim("");
    interimRef.current = "";
    setListening(false);
    return merged;
  }, []);

  const reset = useCallback(() => {
    setTranscript("");
    setInterim("");
    setError(null);
  }, []);

  const liveText = `${transcript}${interim ? ` ${interim}` : ""}`.trim();

  return {
    transcript,
    interim,
    liveText,
    listening,
    supported,
    error,
    start,
    stop,
    reset,
  };
}
