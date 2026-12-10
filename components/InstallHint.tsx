"use client";

import { useEffect, useState } from "react";

const KEY = "ml-install-hint-dismissed";

/** iPhone/iPad Safari, not already opened from the home screen. */
function shouldShow(): boolean {
  const ua = navigator.userAgent;
  const iOS = /iPhone|iPad|iPod/.test(ua) || (ua.includes("Macintosh") && navigator.maxTouchPoints > 1);
  const safari = /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS|GSA/.test(ua);
  const standalone =
    (navigator as Navigator & { standalone?: boolean }).standalone === true || window.matchMedia("(display-mode: standalone)").matches;
  let dismissed = false;
  try {
    dismissed = localStorage.getItem(KEY) === "1";
  } catch {}
  return iOS && safari && !standalone && !dismissed;
}

export function InstallHint() {
  const [show, setShow] = useState(false);
  // Decided after mount: the server can't know the device, and this avoids a hydration mismatch.
  useEffect(() => setShow(shouldShow()), []);
  if (!show) return null;

  const dismiss = () => {
    try {
      localStorage.setItem(KEY, "1");
    } catch {}
    setShow(false);
  };

  return (
    <section className="card flex flex-col gap-2" aria-label="Install Mortal Lock">
      <div className="flex items-start justify-between gap-3">
        <h2 className="font-semibold">Put Mortal Lock on your home screen</h2>
        <button onClick={dismiss} aria-label="Dismiss" className="-mr-1 -mt-1 px-2 text-xl leading-none text-neutral-500">
          ×
        </button>
      </div>
      <ol className="flex list-decimal flex-col gap-1 pl-5 text-sm text-neutral-400">
        <li>
          Tap the <span className="font-semibold text-neutral-200">Share</span> button
          <svg viewBox="0 0 24 24" className="mx-1 inline h-4 w-4 align-[-2px]" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <path d="M12 3v12M8 7l4-4 4 4M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          in Safari&apos;s toolbar.
        </li>
        <li>
          Choose <span className="font-semibold text-neutral-200">Add to Home Screen</span>.
        </li>
        <li>Open it from your home screen and sign in once more.</li>
      </ol>
      <p className="text-xs text-neutral-500">It opens full screen like a regular app, and pick reminders need it.</p>
      <button onClick={dismiss} className="btn-secondary mt-1">
        Got it
      </button>
    </section>
  );
}
