// Alarma2, versión cómplice (F32): muestra los avisos que manda el servicio (Firebase, solo datos)
// y, al tocarlos, abre la página en ese complot. Siempre muestra el aviso: el iPhone corta los avisos
// de una página que recibe pushes sin mostrarlos. No guarda nada ni lee la sesión.
"use strict";
var BASE = self.location.origin + "/complot/";

self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) { e.waitUntil(self.clients.claim()); });

function destino(u) {
  try { var x = new URL(u || BASE, BASE); if (x.origin === self.location.origin && x.pathname.indexOf("/complot/") === 0) return x.href; } catch (e) {}
  return BASE;
}

self.addEventListener("push", function (e) {
  var j = {};
  try { j = e.data ? e.data.json() : {}; } catch (x) { j = {}; }
  var d = j.data || j.notification || {};
  var titulo = String(d.titulo || d.title || "Alarma2").slice(0, 120);
  var opciones = {
    body: String(d.texto || d.body || "").slice(0, 240),
    icon: "/complot/icono-192.png",
    badge: "/complot/icono-192.png",
    tag: d.id ? "a2-" + d.id : "a2",
    silent: d.callado === "1",
    data: { url: destino(d.url) }
  };
  e.waitUntil(self.registration.showNotification(titulo, opciones));
});

self.addEventListener("notificationclick", function (e) {
  e.notification.close();
  var url = destino(e.notification.data && e.notification.data.url);
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (cs) {
    for (var i = 0; i < cs.length; i++) {
      if (cs[i].url.indexOf(BASE) === 0) {
        cs[i].postMessage({ abrir: url });
        return cs[i].focus();
      }
    }
    return self.clients.openWindow(url);
  }));
});
