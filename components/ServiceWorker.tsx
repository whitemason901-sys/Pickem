"use client";

import { useEffect } from "react";

/** Registers /sw.js once per page load. Silent if the browser has no service worker support. */
export function ServiceWorker() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch((e) => console.warn("Service worker not registered", e));
  }, []);
  return null;
}
