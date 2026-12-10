// Mortal Lock service worker.
// Deliberately caches nothing: picks, lines and scores must always come fresh from the
// network. It exists so the app is installable and (next phase) can receive push messages.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));
