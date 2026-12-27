"use strict";

const CACHE_NAME = "gurdas-vaars-v5";
const APP_SHELL = [
  "./",
  "./index.html",
  "./styles.css",
  "./script.js",
  "./manifest.webmanifest",
  "./assets/favicon.svg",
  "./assets/gurbani-app.svg",
  "./assets/gurbani-app-192.png",
  "./assets/gurbani-app-512.png",
  "./assets/gurdas-vaars.json"
];
const APP_SHELL_URLS = new Set(APP_SHELL.map((path) => new URL(path, self.registration.scope).href));
const INDEX_URL = new URL("./index.html", self.registration.scope).href;

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys
        .filter((key) => key.startsWith("gurbani-app-shell-") && key !== CACHE_NAME)
        .map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const requestUrl = new URL(request.url);
  if (request.method !== "GET" || requestUrl.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    const navigation = fetch(request).then((response) => {
      if (response.ok) {
        return caches.open(CACHE_NAME)
          .then((cache) => cache.put(INDEX_URL, response.clone()))
          .then(() => response);
      }
      return response;
    });
    event.respondWith(navigation.catch(() => caches.match(INDEX_URL)));
    return;
  }

  if (!APP_SHELL_URLS.has(requestUrl.href)) return;
  const update = fetch(request).then((response) => {
    if (response.ok) {
      return caches.open(CACHE_NAME).then((cache) => cache.put(request, response.clone())).then(() => response);
    }
    return response;
  });
  event.waitUntil(update.then(() => undefined, () => undefined));
  event.respondWith(caches.match(request).then((cached) => cached || update));
});
