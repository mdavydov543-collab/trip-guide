/* Офлайн-режим: оболочка и фото в кэше, шрифты кэшируются при первом открытии. */
var VERSION = "trip-v5";
var CORE = ["./", "index.html", "style.css", "app.js", "lock.js", "payload.json", "manifest.webmanifest", "icons/icon.svg", "icons/icon-192.png", "icons/icon-512.png"];
var PHOTOS = ["photos/gib-run.jpg", "photos/gib-rock.jpg", "photos/gib-monkey.jpg", "photos/gib-cave.jpg", "photos/gib-sky.jpg", "photos/gib-bridge.jpg", "photos/gib-apes.jpg", "photos/gib-tunnels.jpg", "photos/gib-casemates.jpg", "photos/gib-bay.jpg", "photos/gib-light.jpg", "photos/gib-main.jpg", "photos/alcazar.jpg","photos/catedral.jpg","photos/catedral2.jpg","photos/espana.jpg","photos/gr-albaicin.jpg","photos/gr-capilla.jpg","photos/gr-carlos.jpg","photos/gr-catedral.jpg","photos/gr-darro.jpg","photos/gr-leones.jpg","photos/gr-nicolas.jpg","photos/gr-puerta.jpg","photos/hero.jpg","photos/macarena.jpg","photos/maestranza.jpg","photos/mlg-alcazaba.jpg","photos/mlg-alcazaba2.jpg","photos/mlg-arena.jpg","photos/mlg-ayto-port.jpg","photos/mlg-ayto.jpg","photos/mlg-catedral-in.jpg","photos/mlg-catedral.jpg","photos/mlg-constitucion.jpg","photos/mlg-gibralfaro.jpg","photos/mlg-juderia.jpg","photos/mlg-pompidou.jpg","photos/mlg-teatro.jpg","photos/pilatos.jpg","photos/pilatos2.jpg","photos/pilatos3.jpg","photos/pilatos4.jpg","photos/salvador.jpg","photos/san-luis.jpg","photos/san-telmo.jpg","photos/setas.jpg","photos/torre-oro.jpg","photos/triana.jpg","photos/triunfo.jpg"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) {
    return c.addAll(CORE).then(function () {
      return Promise.all(PHOTOS.map(function (u) { return c.add(u).catch(function () {}); }));
    });
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var req = e.request; if (req.method !== "GET") return;
  var url = new URL(req.url);
  var fonts = url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com";
  if (url.origin !== location.origin && !fonts) return;
  if (req.mode === "navigate") {
    e.respondWith(fetch(req).then(function (r) {
      var copy = r.clone(); caches.open(VERSION).then(function (c) { c.put("index.html", copy); }); return r;
    }).catch(function () { return caches.match("index.html"); }));
    return;
  }
  e.respondWith(caches.match(req).then(function (hit) {
    var net = fetch(req).then(function (r) {
      if (r && (r.ok || r.type === "opaque")) { var copy = r.clone(); caches.open(VERSION).then(function (c) { c.put(req, copy); }); }
      return r;
    }).catch(function () { return hit; });
    return hit || net;
  }));
});
