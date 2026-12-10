"use client";

import { useEffect, useState, useTransition } from "react";
import { removePushSubscriptionAction, savePushSubscriptionAction, sendTestNotificationAction } from "@/lib/actions/notifications";

const VAPID = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? "";

type Status = "loading" | "unsupported" | "needs-install" | "not-configured" | "blocked" | "off" | "on";

function base64UrlToBytes(s: string): Uint8Array<ArrayBuffer> {
  const pad = "=".repeat((4 - (s.length % 4)) % 4);
  const raw = atob((s + pad).replace(/-/g, "+").replace(/_/g, "/"));
  const out = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

function keysOf(sub: PushSubscription) {
  const j = sub.toJSON();
  return { endpoint: sub.endpoint, p256dh: j.keys?.p256dh ?? "", auth: j.keys?.auth ?? "" };
}

function isIOS() {
  const ua = navigator.userAgent;
  return /iPhone|iPad|iPod/.test(ua) || (ua.includes("Macintosh") && navigator.maxTouchPoints > 1);
}

function isStandalone() {
  return (navigator as Navigator & { standalone?: boolean }).standalone === true || window.matchMedia("(display-mode: standalone)").matches;
}

export function NotificationSettings() {
  const [status, setStatus] = useState<Status>("loading");
  const [msg, setMsg] = useState<{ ok?: string; error?: string } | null>(null);
  const [pending, start] = useTransition();

  useEffect(() => {
    (async () => {
      const supported = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
      if (!supported) return setStatus(isIOS() && !isStandalone() ? "needs-install" : "unsupported");
      if (!VAPID) return setStatus("not-configured");
      if (Notification.permission === "denied") return setStatus("blocked");
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription();
      if (sub && Notification.permission === "granted") {
        setStatus("on");
        await savePushSubscriptionAction(keysOf(sub)); // make sure the server still has this device
      } else setStatus("off");
    })().catch(() => setStatus("unsupported"));
  }, []);

  // Must start from the tap itself: iOS only shows the permission prompt for a user gesture.
  async function turnOn() {
    setMsg(null);
    const permission = await Notification.requestPermission();
    if (permission !== "granted") {
      setStatus(permission === "denied" ? "blocked" : "off");
      return;
    }
    try {
      const reg = await navigator.serviceWorker.ready;
      const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: base64UrlToBytes(VAPID) }));
      const res = await savePushSubscriptionAction(keysOf(sub));
      setMsg(res ?? null);
      if (!res?.error) setStatus("on");
    } catch (e) {
      setMsg({ error: `Couldn't turn on notifications (${e instanceof Error ? e.message : "error"}).` });
    }
  }

  function turnOff() {
    start(async () => {
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription();
      if (sub) {
        await removePushSubscriptionAction(sub.endpoint);
        await sub.unsubscribe();
      }
      setStatus("off");
      setMsg({ ok: "Notifications are off for this device." });
    });
  }

  function test() {
    start(async () => setMsg((await sendTestNotificationAction()) ?? null));
  }

  return (
    <div className="flex flex-col gap-3">
      {status === "loading" && <p className="text-sm text-neutral-500">Checking this device…</p>}
      {status === "needs-install" && (
        <p className="text-sm text-neutral-400">
          On iPhone, notifications only work from the home screen app (iOS 16.4 or newer). In Safari tap{" "}
          <span className="font-semibold text-neutral-200">Share → Add to Home Screen</span>, open Mortal Lock from there, sign in, and come back to
          this page.
        </p>
      )}
      {status === "unsupported" && <p className="text-sm text-neutral-400">This browser can&apos;t show notifications. Try Safari or Chrome.</p>}
      {status === "not-configured" && <p className="text-sm text-neutral-400">Notifications aren&apos;t set up on the server yet.</p>}
      {status === "blocked" && (
        <p className="text-sm text-neutral-400">
          Notifications are blocked for Mortal Lock. Turn them on in your phone&apos;s Settings → Notifications → Mortal Lock (or this browser&apos;s
          site settings), then reload.
        </p>
      )}
      {status === "off" && (
        <button onClick={turnOn} className="btn-primary">
          Turn on notifications
        </button>
      )}
      {status === "on" && (
        <>
          <p className="text-sm text-green-400">On for this device.</p>
          <div className="grid grid-cols-2 gap-2">
            <button onClick={test} disabled={pending} className="btn-secondary">
              Send test notification
            </button>
            <button onClick={turnOff} disabled={pending} className="btn-secondary">
              Turn off here
            </button>
          </div>
        </>
      )}
      {msg?.error && <p className="text-sm text-red-400">{msg.error}</p>}
      {/* "On for this device" already says it; show other confirmations (test sent, turned off). */}
      {msg?.ok && !(status === "on" && msg.ok.startsWith("Notifications are on")) && <p className="text-sm text-green-400">{msg.ok}</p>}
    </div>
  );
}
