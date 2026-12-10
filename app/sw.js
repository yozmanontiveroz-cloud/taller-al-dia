/* Taller al Día — service worker. Guarda la app en el equipo en la primera visita para que abra sin conexión.
   Solo sirve archivos de su misma carpeta; los datos del taller no pasan por aquí. */
var VERSION = "8c360909b8ba";
var CACHE = "taller-al-dia-" + VERSION;
var ARCHIVOS = ["demo.html", "icono-192.png", "icono-512.png", "index.html", "manifest.webmanifest", "terminos.html"];

self.addEventListener("install", function (ev) {
  ev.waitUntil(caches.open(CACHE).then(function (c) {
    return c.addAll(ARCHIVOS).then(function () { return c.add("./").then(function () {}, function () {}); });
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (ev) {
  ev.waitUntil(caches.keys().then(function (claves) {
    return Promise.all(claves.map(function (k) { return k.indexOf("taller-al-dia-") === 0 && k !== CACHE ? caches.delete(k) : null; }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener("fetch", function (ev) {
  var pedido = ev.request;
  if (pedido.method !== "GET") return;
  var url = new URL(pedido.url);
  if (url.origin !== self.location.origin) return;
  ev.respondWith(caches.open(CACHE).then(function (c) {
    return c.match(pedido, { ignoreSearch: true }).then(function (guardado) {
      if (guardado) return guardado;
      return fetch(pedido).then(function (r) { return r; }, function () {
        if (pedido.mode === "navigate") return c.match("index.html");
        return new Response("", { status: 504, statusText: "Sin conexión" });
      });
    });
  }));
});
