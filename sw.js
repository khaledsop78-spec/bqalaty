
const CACHE_NAME = "bqalaty-offline-v6";
const FILES_TO_CACHE = [
    "./",
    "./index.html",
        "./manifest.json",
    "./icon-192.png",
    "./icon-512.png",
    "https://www.gstatic.com/firebasejs/13.4.0/firebase-app-compat.js",
    "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth-compat.js",
    "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore-compat.js",
    "https://unpkg.com/html5-qrcode"
];

self.addEventListener("install", (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => cache.addAll(FILES_TO_CACHE))
            .then(() => self.skipWaiting())
    );
});

self.addEventListener("activate", (event) => {
    event.waitUntil(
        caches.keys().then((keys) => {
            return Promise.all(
                keys.filter((key) =>
                    key.startsWith("bqalaty-offline-") &&
                    key !== CACHE_NAME
                ).map((key) => caches.delete(key))
            );
        }).then(() => self.clients.claim())
    );
});

self.addEventListener("fetch", (event) => {
    if (event.request.method !== "GET") {
        return;
    }

    if (event.request.mode === "navigate") {
        event.respondWith(
            fetch(event.request)
                .catch(() => caches.match("./index.html"))
        );
        return;
    }

    const isAppFile = FILES_TO_CACHE.some((file) =>
        new URL(file, self.registration.scope).href ===
        event.request.url
    );

    if (isAppFile) {
        event.respondWith(
            caches.match(event.request)
                .then((cached) => {
                    return cached || fetch(event.request);
                })
        );
    }
});
