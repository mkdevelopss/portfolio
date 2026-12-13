"use client";
import { useRef, useState, useEffect } from "react";
type Recognizer = {
  lang: string;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  abort: () => void;
};
type VoiceWindow = Window & {
  SpeechRecognition?: new () => Recognizer;
  webkitSpeechRecognition?: new () => Recognizer;
};
export function Voice({
  draft,
  write,
  answer,
}: {
  draft: string;
  write: (value: string) => void;
  answer?: string;
}) {
  const recognition = useRef<Recognizer | null>(null);
  const reader = useRef<SpeechSynthesisUtterance | null>(null);
  const [status, show] = useState("");
  const [supported, available] = useState({ mic: false, read: false });
  useEffect(() => {
    const w = window as VoiceWindow;
    const frame = requestAnimationFrame(() =>
      available({
        mic: !!(w.SpeechRecognition || w.webkitSpeechRecognition),
        read: !!window.speechSynthesis,
      }),
    );
    const dialog = document.getElementById("mk-agent");
    function cancel() {
      const r = recognition.current;
      recognition.current = null;
      if (r) {
        r.onend = r.onerror = r.onresult = null;
        r.abort();
      }
      if (reader.current) {
        reader.current = null;
        window.speechSynthesis?.cancel();
      }
      show("");
    }
    dialog?.addEventListener("close", cancel);
    window.addEventListener("pagehide", cancel);
    return () => {
      cancelAnimationFrame(frame);
      dialog?.removeEventListener("close", cancel);
      window.removeEventListener("pagehide", cancel);
      cancel();
    };
  }, [answer]);
  function listen() {
    if (recognition.current) {
      recognition.current.abort();
      return;
    }
    const w = window as VoiceWindow;
    const Speech = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Speech) return;
    try {
      const r = new Speech();
      recognition.current = r;
      r.lang = "en-US";
      r.onresult = (e) => {
        if (recognition.current === r)
          write([draft, e.results[0][0].transcript].join(" ").trim().slice(0, 500));
      };
      r.onerror = () => show("Voice input unavailable. Type your question instead.");
      r.onend = () => {
        if (recognition.current === r) {
          recognition.current = null;
          show((s) => (s === "Listening" ? "" : s));
        }
      };
      show("Listening");
      r.start();
    } catch {
      recognition.current = null;
      show("Voice input unavailable. Type your question instead.");
    }
  }
  function speak() {
    if (reader.current) {
      reader.current = null;
      speechSynthesis.cancel();
      show("");
      return;
    }
    if (!answer) return;
    const reply = new SpeechSynthesisUtterance(answer);
    reader.current = reply;
    reply.onend = () => {
      if (reader.current === reply) {
        reader.current = null;
        show("");
      }
    };
    reply.onerror = () => {
      if (reader.current === reply) {
        reader.current = null;
        show("Read aloud unavailable.");
      }
    };
    show("Reading");
    speechSynthesis.speak(reply);
  }
  if (!supported.mic && (!supported.read || !answer)) return null;
  return (
    <div className="voice">
      {supported.mic && (
        <button type="button" disabled={status === "Reading"} onClick={listen}>
          {status === "Listening" ? "Cancel dictation" : "Dictate"}
        </button>
      )}
      {answer && supported.read && (
        <button type="button" disabled={status === "Listening"} onClick={speak}>
          {status === "Reading" ? "Stop reading" : "Read aloud"}
        </button>
      )}
      <small role="status">
        {status ||
          (supported.mic ? "Your browser may process speech online. Review before sending." : "")}
      </small>
    </div>
  );
}
