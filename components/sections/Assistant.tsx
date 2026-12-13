"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AskPanel } from "./AskPanel";

export function Assistant({ name }: { name: string }) {
  const path = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const launcher = useRef<HTMLButtonElement>(null);
  const [session, setSession] = useState(0);

  function open() {
    const panel = dialog.current;
    if (!panel || panel.open) return;
    panel.showModal();
    if (matchMedia("(pointer: fine)").matches) panel.querySelector("input")?.focus({ preventScroll: true });
  }

  useEffect(() => {
    const check = () => {
      if (location.hash !== "#assistant") return;
      history.replaceState(history.state, "", location.pathname + location.search);
      open();
    };
    check();
    window.addEventListener("hashchange", check);
    return () => window.removeEventListener("hashchange", check);
  }, [path]);

  if (path.startsWith("/admin")) return null;
  return <>
    <button ref={launcher} className="agent-launch" aria-label="Ask about Muzammil" title="Ask about Muzammil"
      type="button" aria-haspopup="dialog" aria-controls="mk-agent" onClick={open}>
      <span className="agent-face" aria-hidden="true"><i/><i/></span>
    </button>
    <dialog ref={dialog} id="mk-agent" aria-labelledby="ask-title"
      onClose={() => {
        const trigger = launcher.current;
        trigger?.focus({preventScroll:true});
      }}
      onClick={e => {
        if (e.target === e.currentTarget || (e.target as Element).closest("a")) dialog.current?.close();
      }}>
      <AskPanel key={path+":"+session} name={name} project={path.startsWith("/projects/") ? path.split("/")[2] : undefined}
        reset={() => { setSession(s => s + 1); requestAnimationFrame(() => dialog.current?.querySelector("input")?.focus()); }}
        close={() => dialog.current?.close()} />
    </dialog>
  </>;
}
