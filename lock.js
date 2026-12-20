/* Замок: данные поездки зашифрованы (AES-GCM, ключ из пароля через PBKDF2). Без пароля в репозитории только шифр. */
"use strict";
(function () {
  var KEY_STORE = "trip-sev-mal.key";
  function b64(u8) { var s = ""; for (var i = 0; i < u8.length; i++) s += String.fromCharCode(u8[i]); return btoa(s); }
  function unb64(s) { var b = atob(s), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
  function derive(pass, salt, iter) {
    return crypto.subtle.importKey("raw", new TextEncoder().encode(pass), "PBKDF2", false, ["deriveKey"]).then(function (k) {
      return crypto.subtle.deriveKey({ name: "PBKDF2", salt: salt, iterations: iter, hash: "SHA-256" }, k, { name: "AES-GCM", length: 256 }, true, ["decrypt"]);
    });
  }
  function decrypt(key, p) {
    return crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(p.iv) }, key, unb64(p.ct)).then(function (buf) { return JSON.parse(new TextDecoder().decode(buf)); });
  }
  function start(data) {
    Object.keys(data).forEach(function (k) { window[k] = data[k]; });
    var s = document.createElement("script"); s.src = "app.js"; document.body.appendChild(s);
  }
  function form(payload, err) {
    var main = document.getElementById("main");
    main.replaceChildren();
    var f = document.createElement("form"); f.className = "lock card";
    var h = document.createElement("h1"); h.textContent = "Путеводитель поездки";
    var p = document.createElement("p"); p.className = "mute"; p.textContent = "Введи пароль, который тебе прислали вместе со ссылкой. Телефон его запомнит, дальше сайт работает и без интернета.";
    var lab = document.createElement("label"); lab.htmlFor = "pw"; lab.textContent = "Пароль";
    var inp = document.createElement("input"); inp.id = "pw"; inp.type = "password"; inp.autocomplete = "current-password"; inp.required = true; inp.autocapitalize = "none"; inp.spellcheck = false;
    var e = document.createElement("p"); e.className = "need"; e.setAttribute("role", "alert"); e.textContent = err || "";
    var btn = document.createElement("button"); btn.className = "btn primary block"; btn.type = "submit"; btn.textContent = "Открыть";
    var fd = document.createElement("div"); fd.className = "field"; fd.append(lab, inp);
    f.append(h, p, fd, e, btn); main.append(f); inp.focus();
    f.addEventListener("submit", function (ev) {
      ev.preventDefault(); btn.disabled = true; btn.textContent = "Открываю…";
      derive(inp.value.trim(), unb64(payload.salt), payload.iter).then(function (key) {
        return decrypt(key, payload).then(function (data) {
          return crypto.subtle.exportKey("raw", key).then(function (raw) {
            try { localStorage.setItem(KEY_STORE, b64(new Uint8Array(raw))); } catch (x) {}
            start(data);
          });
        });
      }).catch(function () { form(payload, "Пароль не подошёл. Проверь раскладку и регистр."); });
    });
  }
  fetch("payload.json", { cache: "no-cache" }).catch(function () { return caches.match("payload.json"); }).then(function (r) { return r.json(); }).then(function (payload) {
    var saved = null; try { saved = localStorage.getItem(KEY_STORE); } catch (x) {}
    if (!saved) return form(payload);
    crypto.subtle.importKey("raw", unb64(saved), { name: "AES-GCM" }, false, ["decrypt"])
      .then(function (key) { return decrypt(key, payload); }).then(start)
      .catch(function () { try { localStorage.removeItem(KEY_STORE); } catch (x) {} form(payload); });
  }).catch(function () {
    var m = document.getElementById("main"); m.textContent = "Не удалось загрузить путеводитель. Открой ссылку один раз с интернетом.";
  });
})();
