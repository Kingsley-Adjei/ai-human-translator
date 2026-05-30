"use client";

import { createContext, useCallback, useContext, useState } from "react";

const SessionContext = createContext(null);

const INITIAL = {
  active: false,
  speakerA: "twi",
  speakerB: "ga",
  turn: "A",
  phase: "idle",
  transcript: "",
  translation: "",
};

export function SessionProvider({ children }) {
  const [session, setSession] = useState(INITIAL);

  const startSession = useCallback(({ speakerA, speakerB }) => {
    setSession({
      ...INITIAL,
      active: true,
      speakerA,
      speakerB,
      turn: "A",
    });
  }, []);

  const patchSession = useCallback((updates) => {
    setSession((prev) => ({ ...prev, ...updates }));
  }, []);

  const nextTurn = useCallback(() => {
    setSession((prev) => ({
      ...prev,
      turn: prev.turn === "A" ? "B" : "A",
      phase: "idle",
      transcript: "",
      translation: "",
    }));
  }, []);

  const endSession = useCallback(() => {
    setSession(INITIAL);
  }, []);

  return (
    <SessionContext.Provider
      value={{ session, startSession, patchSession, nextTurn, endSession }}
    >
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) {
    throw new Error("useSession must be used within SessionProvider");
  }
  return ctx;
}
