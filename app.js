/* Путеводитель «Севилья → Малага». Без внешних библиотек. Внешние сервисы по просьбе владельца: Open-Meteo (погода), Google Maps embed (карта). */
"use strict";
(function () {
  var PH = window.PHOTOS || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };

  /* ---------- состояние на устройстве ---------- */
  var KEY = "trip-sev-mal.v1";
  var S = { marks: {}, checks: {}, theme: "auto", rate: 1 };
  try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

  /* ---------- DOM-помощник без innerHTML ---------- */
  function h(tag, attrs) {
    var el = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      var v = attrs[k];
      if (v == null || v === false) continue;
      if (k === "class") el.className = v;
      else if (k === "text") el.textContent = v;
      else if (k.slice(0, 2) === "on") el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? "" : v);
    }
    for (var i = 2; i < arguments.length; i++) add(el, arguments[i]);
    return el;
  }
  function add(el, c) {
    if (c == null || c === false) return;
    if (Array.isArray(c)) { c.forEach(function (x) { add(el, x); }); return; }
    el.appendChild(typeof c === "string" || typeof c === "number" ? document.createTextNode(String(c)) : c);
  }
  /* Иконки: обводка 2px в духе Lucide */
  var IC = {
    home: "M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z",
    route: "M6 3a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM18 15a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM9 6h6.5a3.5 3.5 0 0 1 0 7h-7a3.5 3.5 0 0 0 0 7H15",
    pin: "M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
    map: "M9 4 3 6.5v13.5L9 17.5l6 2.5 6-2.5V4l-6 2.5zM9 4v13.5M15 6.5V20",
    more: "M4 6h16M4 12h16M4 18h16",
    ticket: "M3 8V6a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1v2a2.5 2.5 0 0 0 0 5v5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-5a2.5 2.5 0 0 0 0-5zM14 5v14",
    wallet: "M3 7a2 2 0 0 1 2-2h13v4M3 7v11a2 2 0 0 0 2 2h15V9H5a2 2 0 0 1-2-2zM16 14.5h.01",
    info: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5M12 8h.01",
    alert: "M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01",
    sos: "M12 3 3 7v5c0 5 3.8 8.4 9 9 5.2-.6 9-4 9-9V7zM12 8v5M12 16h.01",
    check: "M9 11l3 3 8-8M20 12v7a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h11",
    search: "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.3-4.3",
    sun: "M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4",
    moon: "M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z",
    headph: "M3 18v-6a9 9 0 0 1 18 0v6M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z",
    play: "M6 4l14 8-14 8z",
    stop: "M6 6h12v12H6z",
    print: "M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v8H6z",
    ext: "M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6",
    train: "M8 3h8a4 4 0 0 1 4 4v8a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V7a4 4 0 0 1 4-4zM4 11h16M8 15h.01M16 15h.01M8 18l-2 3M16 18l2 3",
    chev: "M9 6l6 6-6 6",
    back: "M15 18l-6-6 6-6",
    x: "M18 6 6 18M6 6l12 12",
    ok: "M20 6 9 17l-5-5",
    clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2",
    euro: "M18 7a6.5 6.5 0 1 0 0 10M4 10h9M4 14h9",
    star: "M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z",
    cal: "M4 5h16v16H4zM16 3v4M8 3v4M4 10h16",
    users: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8",
    camera: "M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
    walk: "M13 4a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM9 22l2-7 3 3v6M7 12l2-4 4-1 3 4 3 1M11 15l-1-5",
    bulb: "M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.3h6c0-1 .4-1.8 1-2.3A7 7 0 0 0 12 2z",
    swap: "M16 3l4 4-4 4M20 7H4M8 21l-4-4 4-4M4 17h16",
    phone: "M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z",
    plus: "M12 5v14M5 12h14",
    trash: "M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6",
    eye: "M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
    lock: "M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4",
    cloud: "M17.5 19H8a6 6 0 1 1 5.7-7.9A4.5 4.5 0 1 1 17.5 19z",
    cloudsun: "M12 2v2M4.9 4.9l1.4 1.4M20 12h2M19.1 4.9l-1.4 1.4M15.9 13.1A4 4 0 1 0 8.1 11M13 22H7a5 5 0 1 1 4.9-6H13a3 3 0 0 1 0 6z",
    rain: "M20 16.6A5 5 0 0 0 18 7h-1.3A8 8 0 1 0 4 15.3M16 14v6M8 14v6M12 16v6",
    storm: "M19 16.9A5 5 0 0 0 18 7h-1.3a8 8 0 1 0-11.7 9M13 11l-4 6h6l-4 6",
    sunset: "M17 18a5 5 0 0 0-10 0M12 9V2M4.2 10.2l1.4 1.4M1 18h2M21 18h2M18.4 11.6l1.4-1.4M23 22H1M16 5l-4 4-4-4"
  };
  function icon(n, cls) {
    var s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("class", "i" + (cls ? " " + cls : "")); s.setAttribute("aria-hidden", "true");
    var p = document.createElementNS("http://www.w3.org/2000/svg", "path"); p.setAttribute("d", IC[n] || IC.info); s.appendChild(p);
    return s;
  }
  function ext(href, label, cls) {
    return h("a", { href: href, target: "_blank", rel: "noopener noreferrer", class: cls || null }, label);
  }
  function gmaps(q) { return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(q); }
  function placeById(id) { for (var i = 0; i < PLACES.length; i++) if (PLACES[i].id === id) return PLACES[i]; return null; }
  function dayById(id) { for (var i = 0; i < DAYS.length; i++) if (DAYS[i].id === id) return DAYS[i]; return null; }
  function verdictPill(v) { var x = VERDICT[v]; return h("span", { class: "pill " + x.c }, x.t); }
  function toast(t) {
    var el = h("div", { class: "toast", role: "status" }, t); document.body.appendChild(el);
    setTimeout(function () { el.remove(); }, 2200);
  }

  /* ---------- время (Мадрид) ---------- */
  function madridParts(d) {
    var f = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
    var o = {}; f.formatToParts(d).forEach(function (p) { o[p.type] = p.value; });
    return { date: o.year + "-" + o.month + "-" + o.day, min: (+o.hour) * 60 + (+o.minute) };
  }
  function dl(d) { return d.label || d.id + ".12"; }
  function stopMin(t) { var m = /(\d{1,2}):(\d{2})/.exec(t || ""); return m ? (+m[1]) * 60 + (+m[2]) : null; }
  function todayDayId() {
    var p = madridParts(new Date());
    for (var i = 0; i < DAYS.length; i++) if (DAYS[i].date === p.date) return DAYS[i].id;
    return p.date < DAYS[0].date ? DAYS[0].id : null;
  }
  function allEvents() {
    var ev = [];
    DAYS.forEach(function (d) {
      var prev = -1;
      d.stops.forEach(function (s, i) {
        var m = stopMin(s.t); if (m == null) return;
        if (m < prev) m += 1440; /* 0:00 после 23:45 — это уже следующий день */
        prev = m;
        ev.push({ day: d, i: i, s: s, at: new Date(Date.parse(d.date + "T00:00:00+01:00") + m * 60000) });
      });
    });
    return ev;
  }
  function nextEvent() {
    var now = Date.now(), ev = allEvents();
    for (var i = 0; i < ev.length; i++) if (ev[i].at.getTime() >= now - 20 * 60000) return ev[i];
    return null;
  }

  /* ---------- отметки «был / пропустил» ---------- */
  function markKey(d, i) { return d + "-" + i; }
  function markable(d) { return d.stops.map(function (s, i) { return i; }); }
  function progress() {
    var total = 0, done = 0, skip = 0;
    DAYS.forEach(function (d) { markable(d).forEach(function (i) { total++; var v = S.marks[markKey(d.id, i)]; if (v === "done") done++; if (v === "skip") skip++; }); });
    return { total: total, done: done, skip: skip };
  }

  /* ---------- тема ---------- */
  var mq = window.matchMedia("(prefers-color-scheme: dark)");
  function applyTheme() {
    var dark = S.theme === "dark" || (S.theme === "auto" && mq.matches);
    document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
    var meta = $('meta[name="theme-color"]'); if (meta) meta.setAttribute("content", dark ? "#16110E" : "#E4A62B");
    var b = $("#themeBtn"); if (b) { b.replaceChildren(icon(dark ? "sun" : "moon")); b.setAttribute("aria-label", dark ? "Светлая тема" : "Тёмная тема"); }
  }
  mq.addEventListener && mq.addEventListener("change", applyTheme);

  /* ---------- озвучка ---------- */
  var speech = { on: null };
  /* Голос: сначала выбранный вручную, иначе лучший доступный (улучшенные и нейросетевые голоса впереди) */
  function voiceScore(v) {
    var n = (v.name + " " + (v.voiceURI || "")).toLowerCase(), s = 0;
    if (/premium|enhanced|улучш|neural|natural|online|wavenet|studio/.test(n)) s += 50;
    if (/google/.test(n)) s += 20;
    if (/milena|милена|katya|катя|svetlana|светлана|dariya|дарья|yuri|юрий/.test(n)) s += 10;
    if (v.localService) s += 2;
    if (/compact|eloquence/.test(n)) s -= 30;
    return s;
  }
  function voicesFor(lang) {
    if (!window.speechSynthesis) return [];
    return speechSynthesis.getVoices().filter(function (v) { return v.lang && v.lang.toLowerCase().replace("_", "-").indexOf(lang) === 0; })
      .sort(function (a, b) { return voiceScore(b) - voiceScore(a); });
  }
  function voiceFor(lang) {
    var vs = voicesFor(lang); if (!vs.length) return null;
    if (lang === "ru" && S.voice) for (var i = 0; i < vs.length; i++) if (vs[i].voiceURI === S.voice || vs[i].name === S.voice) return vs[i];
    return vs[0];
  }
  function stopSpeak() {
    try { window.speechSynthesis && speechSynthesis.cancel(); } catch (e) {}
    document.querySelectorAll(".tour p.on").forEach(function (p) { p.classList.remove("on"); });
    speech.on = null;
  }
  function speakParas(paras, lang) {
    stopSpeak();
    if (!window.speechSynthesis) { toast("Браузер не умеет читать вслух"); return; }
    var v = voiceFor(lang.slice(0, 2));
    if (!v && lang === "ru-RU") toast("Русского голоса нет в системе, читаю как получится");
    paras.forEach(function (p) {
      var text = typeof p === "string" ? p : p.textContent;
      (text.match(/[^.!?…]+[.!?…]*/g) || [text]).forEach(function (chunk, ci) {
        var u = new SpeechSynthesisUtterance(chunk.trim());
        u.lang = lang; u.rate = S.rate; if (v) u.voice = v;
        if (typeof p !== "string" && ci === 0) u.onstart = function () {
          document.querySelectorAll(".tour p.on").forEach(function (x) { x.classList.remove("on"); }); p.classList.add("on");
        };
        speechSynthesis.speak(u);
      });
    });
  }
  if (window.speechSynthesis) speechSynthesis.onvoiceschanged = function () { if (/^#\/tours/.test(CUR)) render(); };

  /* ---------- окно «показать» ---------- */
  function showBig(big, sub, img) {
    var d = h("dialog", { class: "show", "aria-label": "Показать на экране" },
      h("div", { class: "wrap" },
        h("div", { class: "btns" }, h("button", { class: "btn", type: "button", onclick: function () { d.close(); } }, icon("x"), "Закрыть")),
        img ? h("img", { src: img, alt: big }) : null,
        h("div", { class: "big" }, big),
        sub ? h("div", { class: "sub" }, sub) : null));
    d.addEventListener("close", function () { d.remove(); });
    document.body.appendChild(d); d.showModal();
  }

  /* ---------- оболочка ---------- */
  var NAV = [
    ["#/", "home", "Сегодня"], ["#/day", "route", "План"], ["#/places", "pin", "Места"], ["#/map", "map", "Карта"], ["#/more", "more", "Ещё"]
  ];
  var RAIL = [
    ["#/", "home", "Сегодня"], ["#/day/28", "route", "28.12 Севилья"], ["#/day/29", "route", "29.12 Севилья"], ["#/day/30", "train", "30.12 В Малагу"],
    ["#/day/31", "sunset", "31.12 Малага"], ["#/day/01", "sunset", "01.01 Малага"], ["#/day/02", "train", "02.01 Гибралтар"], ["#/day/03", "train", "03.01 Вылет"],
    ["#/malaga", "info", "Малага и Гибралтар"], ["#/places", "pin", "Места"], ["#/tours", "headph", "Экскурсии"], ["#/map", "map", "Карта"],
    ["#/tickets", "ticket", "Билеты и брони"], ["#/budget", "wallet", "Бюджет"], ["#/info", "info", "Практика"], ["#/sos", "sos", "Безопасность"],
    ["#/check", "check", "Проверить"], ["#/search", "search", "Поиск"]
  ];
  function buildShell() {
    var app = $("#app");
    var tabbar = h("nav", { class: "tabbar", "aria-label": "Разделы" }, NAV.map(function (n) {
      return h("a", { href: n[0], "data-sec": n[0] }, icon(n[1]), n[2]);
    }));
    var rail = h("nav", { class: "rail", "aria-label": "Все разделы" },
      h("div", { class: "brand" }, TRIP.title, h("small", null, TRIP.dates)),
      RAIL.map(function (n) { return h("a", { href: n[0], "data-sec": n[0] }, icon(n[1]), n[2]); }));
    var top = h("header", { class: "top" },
      h("button", { class: "iconbtn", id: "backBtn", type: "button", "aria-label": "Назад", onclick: goBack }, icon("back")),
      h("div", { class: "ttl", id: "ttl" }, TRIP.title),
      h("a", { class: "iconbtn", href: "#/search", "aria-label": "Поиск" }, icon("search")),
      h("button", { class: "iconbtn", id: "themeBtn", type: "button", onclick: function () {
        var dark = document.documentElement.getAttribute("data-theme") === "dark";
        S.theme = dark ? "light" : "dark"; save(); applyTheme();
      } }));
    var off = h("div", { class: "offline", id: "offline", hidden: true }, "Нет сети. Всё, что ты открывал, работает из памяти телефона.");
    var main = h("main", { id: "main", tabindex: "-1" });
    app.replaceChildren(rail, top, off, main, tabbar);
    function net() { $("#offline").hidden = navigator.onLine; }
    window.addEventListener("online", net); window.addEventListener("offline", net); net();
  }

  function setActive(hash, title) {
    var sec = hash === "#/" || hash === "" ? "#/" : hash;
    document.querySelectorAll("[data-sec]").forEach(function (a) {
      var s = a.getAttribute("data-sec"), on;
      if (a.parentNode.classList.contains("tabbar")) {
        on = s === "#/" ? sec === "#/" :
          s === "#/day" ? sec.indexOf("#/day") === 0 || sec === "#/malaga" :
          s === "#/places" ? sec.indexOf("#/place") === 0 || sec.indexOf("#/tours") === 0 :
          s === "#/map" ? sec === "#/map" :
          ["#/more", "#/tickets", "#/budget", "#/info", "#/sos", "#/check", "#/print", "#/vault"].indexOf(sec.split("?")[0]) >= 0;
      } else on = sec === s || (s !== "#/" && sec.indexOf(s + "/") === 0);
      if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    $("#ttl").textContent = title || TRIP.title;
    $("#backBtn").style.visibility = sec === "#/" ? "hidden" : "visible";
    document.title = (title && title !== TRIP.title ? title + " · " : "") + TRIP.title;
  }

  /* ---------- экраны ---------- */
  function tilePattern() {
    /* восьмиконечная звезда азулежу, геометрия */
    var s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("viewBox", "0 0 100 100"); s.setAttribute("class", "tile"); s.setAttribute("aria-hidden", "true");
    var NS = "http://www.w3.org/2000/svg";
    var g = document.createElementNS(NS, "g");
    g.setAttribute("fill", "none"); g.setAttribute("stroke", "#1B1410"); g.setAttribute("stroke-width", "3");
    [["rect", { x: 22, y: 22, width: 56, height: 56 }], ["rect", { x: 22, y: 22, width: 56, height: 56, transform: "rotate(45 50 50)" }],
     ["circle", { cx: 50, cy: 50, r: 12 }], ["path", { d: "M0 0h100v100H0z" }]].forEach(function (e) {
      var el = document.createElementNS(NS, e[0]); for (var k in e[1]) el.setAttribute(k, e[1][k]); g.appendChild(el);
    });
    s.appendChild(g);
    return s;
  }

  function vHome() {
    var now = Date.now(), start = new Date(TRIP.start).getTime(), end = new Date(TRIP.end).getTime();
    var cnt;
    if (now < start) {
      var days = Math.round((Date.parse(TRIP.start.slice(0, 10) + "T12:00:00Z") - Date.parse(madridParts(new Date()).date + "T12:00:00Z")) / 86400000);
      cnt = days === 0 ? h("div", { class: "count" }, h("span", null, "Сегодня прилёт в Севилью, " + TRIP.start.slice(11, 16))) :
        days === 1 ? h("div", { class: "count" }, h("b", null, "Завтра"), h("span", null, "прилёт в Севилью, " + TRIP.start.slice(11, 16))) :
        h("div", { class: "count" }, h("b", null, String(days)), h("span", null, plural(days, "день", "дня", "дней") + " до прилёта в Севилью"));
    } else if (now <= end) {
      var dn = Math.round((Date.parse(madridParts(new Date()).date + "T12:00:00Z") - Date.parse(TRIP.start.slice(0, 10) + "T12:00:00Z")) / 86400000) + 1;
      cnt = h("div", { class: "count" }, h("b", null, String(dn)), h("span", null, "день поездки из " + DAYS.length));
    } else cnt = h("div", { class: "count" }, h("span", null, "Поездка закончилась. План остаётся здесь."));

    var ne = nextEvent();
    var next = h("section", { class: "next", "aria-label": "Ближайшее событие" },
      h("div", { class: "k" }, ne ? "Ближайшее · " + ne.day.wd + " " + dl(ne.day) : "Ближайшее"),
      ne ? h("div", { class: "w" }, h("span", { class: "time" }, ne.s.t.replace("~", "")), h("span", { class: "what" }, ne.s.name)) :
        h("div", { class: "w" }, h("span", { class: "what" }, "План поездки пройден")),
      ne && ne.s.note ? h("p", { class: "small mute", style: "margin:6px 0 0" }, ne.s.note) : null,
      ne ? h("div", { class: "btns" }, h("a", { class: "btn primary", href: "#/day/" + ne.day.id }, icon("route"), "План дня"),
        (function () { var q = ne.s.place ? placeById(ne.s.place).es : ne.s.q; return q ? ext(gmaps(q), [icon("map"), "На карте"], "btn") : null; })()) : null);

    var td = todayDayId();
    var quick = h("nav", { class: "quick", "aria-label": "Быстрые действия" },
      h("a", { href: "#/day/" + (td || DAYS[DAYS.length - 1].id) }, icon("route"), "План на сегодня"),
      h("a", { href: "#/tickets" }, icon("ticket"), "Билеты"),
      h("a", { href: "#/map" }, icon("map"), "Карта"),
      h("a", { href: "#/sos", class: "sos" }, icon("sos"), "SOS"));

    var p = progress();
    var pct = p.total ? Math.round((p.done + p.skip) / p.total * 100) : 0;
    var prog = h("section", { class: "card" },
      h("h3", null, "Прогресс по плану"),
      h("div", { class: "progress", role: "progressbar", "aria-valuenow": pct, "aria-valuemin": 0, "aria-valuemax": 100 }, h("i", { style: "width:" + pct + "%" })),
      h("p", { class: "small mute", style: "margin:0" }, "Был: " + p.done + " · пропустил: " + p.skip + " · осталось: " + (p.total - p.done - p.skip) + " из " + p.total));

    var wx = weatherSection();

    var days = h("section", { class: "sec" }, h("h2", null, "Дни"),
      h("ul", { class: "menu" }, DAYS.map(function (d) {
        return h("li", null, h("a", { href: "#/day/" + d.id }, icon(d.id === "30" || d.id === "02" || d.id === "03" ? "train" : "route"),
          h("span", null, h("b", null, d.wd + " " + dl(d) + " "), d.title), icon("chev", "chev")));
      }), h("li", null, h("a", { href: "#/malaga" }, icon("sunset"), h("span", null, h("b", null, "Справка "), "Малага и Гибралтар: дорога, вылет, праздники"), icon("chev", "chev")))));

    var hero = h("section", { class: "hero photo" }, h("div", { class: "eyebrow" }, "Andalucía · ¡Buen viaje!"), h("h1", null, TRIP.title), h("div", { class: "dates" }, TRIP.dates + (TRIP.sub ? " · " + TRIP.sub : "")), cnt);
    return [hero, next, quick, h("div", { class: "sec" }, prog), wx, days];
  }


  /* ---------- прогноз погоды: Open-Meteo, без ключа; последний ответ хранится на телефоне ---------- */
  var WX_KEY = "trip-sev-mal.wx";
  var WX_CITIES = { sev: { name: "Севилья", lat: 37.389, lng: -5.984, aemet: "https://www.aemet.es/es/eltiempo/prediccion/municipios/sevilla-id41091" },
    mal: { name: "Малага", lat: 36.721, lng: -4.421, aemet: "https://www.aemet.es/es/eltiempo/prediccion/municipios/malaga-id29067" },
    gib: { name: "Гибралтар", lat: 36.14, lng: -5.35, aemet: "https://www.aemet.es/es/eltiempo/prediccion/municipios/linea-de-la-concepcion-la-id11022" } };
  var TRIP_DAYS = ["2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02", "2027-01-03"];
  function cityFor(date) { return date <= "2026-12-29" ? "sev" : date === "2027-01-02" ? "gib" : "mal"; }
  function wxCode(c) {
    if (c === 0) return ["sun", "Ясно"];
    if (c <= 2) return ["cloudsun", "Переменная облачность"];
    if (c === 3) return ["cloud", "Пасмурно"];
    if (c === 45 || c === 48) return ["cloud", "Туман"];
    if (c >= 95) return ["storm", "Гроза"];
    if ((c >= 51 && c <= 67) || (c >= 80 && c <= 82)) return ["rain", "Дождь"];
    if (c >= 71 && c <= 86) return ["rain", "Осадки"];
    return ["cloud", "Облачно"];
  }
  function wxCached() { try { return JSON.parse(localStorage.getItem(WX_KEY) || "null"); } catch (e) { return null; } }
  function wxFetch() {
    var keys = Object.keys(WX_CITIES);
    return Promise.all(keys.map(function (k) {
      var c = WX_CITIES[k];
      var url = "https://api.open-meteo.com/v1/forecast?latitude=" + c.lat + "&longitude=" + c.lng +
        "&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code&timezone=Europe%2FMadrid&forecast_days=16";
      return fetch(url).then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); });
    })).then(function (res) {
      var out = { t: Date.now(), d: {} };
      keys.forEach(function (k, i) {
        var dl = res[i].daily || {}; out.d[k] = {};
        (dl.time || []).forEach(function (day, j) {
          out.d[k][day] = { hi: dl.temperature_2m_max[j], lo: dl.temperature_2m_min[j], pr: dl.precipitation_probability_max ? dl.precipitation_probability_max[j] : null, c: dl.weather_code[j] };
        });
      });
      try { localStorage.setItem(WX_KEY, JSON.stringify(out)); } catch (e) {}
      return out;
    });
  }
  function weatherSection() {
    var body = h("div");
    var sec = h("section", { class: "sec" }, h("h2", null, "Погода на дни поездки"), body);
    function draw(data, state) {
      var tiles = TRIP_DAYS.map(function (day) {
        var k = cityFor(day), f = data && data.d[k] && data.d[k][day];
        var dd = day.slice(8, 10) + "." + day.slice(5, 7);
        if (!f) return h("div", { class: "wxday none" }, h("div", { class: "d" }, dd), h("div", { class: "c" }, WX_CITIES[k].name), h("div", { class: "small mute" }, "Прогноза ещё нет"));
        var w = wxCode(f.c);
        return h("div", { class: "wxday" + (f.pr >= 50 ? " wet" : "") },
          h("div", { class: "d" }, dd), h("div", { class: "c" }, WX_CITIES[k].name),
          icon(w[0]), h("span", { class: "sr" }, w[1]),
          h("div", { class: "t num" }, Math.round(f.hi) + "°", h("span", null, " / " + Math.round(f.lo) + "°")),
          f.pr != null ? h("div", { class: "p num" }, "дождь " + f.pr + "%") : null);
      });
      var has = data && Object.keys(data.d.sev || {}).length;
      var note;
      if (has) {
        var when = new Date(data.t).toLocaleString("ru-RU", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
        note = "Прогноз Open-Meteo, обновлён " + when + (state === "offline" ? ". Сейчас нет сети, показываю последний сохранённый." : ".") + " Дальше 16 дней прогноза нет.";
      } else {
        note = state === "loading" ? "Загружаю прогноз…" : "Прогноз не загрузился (нет сети). Норма конца декабря: Севилья около 16° днём и 6° ночью, Малага около 18° и 9°.";
      }
      body.replaceChildren(
        h("div", { class: "wxstrip", role: "list" }, tiles.map(function (t) { t.setAttribute("role", "listitem"); return t; })),
        h("p", { class: "small mute", style: "margin-top:8px" }, note, " ",
          ext(WX_CITIES.sev.aemet, "AEMET Севилья"), ", ", ext(WX_CITIES.mal.aemet, "AEMET Малага"), ", ", ext(WX_CITIES.gib.aemet, "AEMET Ла-Линея"), ". Закат в Севилье около 18:10 (оценка)."));
    }
    var cached = wxCached();
    draw(cached, cached ? "ok" : "loading");
    var fresh = cached && Date.now() - cached.t < 3 * 3600000;
    if (!fresh) {
      if (navigator.onLine === false) draw(cached, "offline");
      else wxFetch().then(function (d) { if (sec.isConnected) draw(d, "ok"); }).catch(function () { if (sec.isConnected) draw(cached, "offline"); });
    }
    return sec;
  }

  function plural(n, a, b, c) { var m10 = n % 10, m100 = n % 100; return m10 === 1 && m100 !== 11 ? a : (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20) ? b : c); }

  function dayTabs(cur) {
    return h("nav", { class: "daytabs", "aria-label": "Дни" },
      DAYS.map(function (d) {
        return h("a", { href: "#/day/" + d.id, "aria-current": d.id === cur ? "page" : null }, h("small", null, d.wd), h("b", null, dl(d)));
      }));
  }

  function esDate(iso) {
    var d = new Date(iso + "T12:00:00"), W = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
    var M = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
    return W[d.getDay()] + ", " + d.getDate() + " de " + M[d.getMonth()];
  }
  function vDay(id) {
    var d = dayById(id) || dayById(todayDayId() || "28");
    var nowP = madridParts(new Date()), nowStop = -1;
    if (nowP.date === d.date) { var pm = -1; d.stops.forEach(function (s, i) { var m = stopMin(s.t); if (m == null) return; if (m < pm) m += 1440; pm = m; if (m <= nowP.min) nowStop = i; }); }
    var st = { ok: ["Успеваю", "ok"], warn: ["Впритык", "warn"], bad: ["Не успеваю", "bad"] }[d.status];

    var route = h("ol", { class: "route", "aria-label": "Маршрут дня" }, d.stops.map(function (s, i) {
      var k = markKey(d.id, i), v = S.marks[k];
      var li = h("li", { class: "stop" + (v ? " " + v : "") + (i === nowStop ? " now" : "") });
      var pl = s.place ? placeById(s.place) : null;
      function setMark(val) {
        S.marks[k] = S.marks[k] === val ? undefined : val; if (!S.marks[k]) delete S.marks[k]; save(); render();
      }
      var ph = (PH[s.img || s.place] || [])[0];
      var mapQ = pl ? pl.es : s.q;
      var kind = s.kind === "foto" ? h("span", { class: "pill foto" }, icon("camera"), "Фототочка") : s.kind === "food" ? h("span", { class: "pill mute" }, "Еда") : null;
      if (s.sec) li.setAttribute("data-sec", s.sec);
      add(li, [
        h("div", { class: "time" }, s.t, s.end ? h("small", null, "до " + s.end) : null),
        h("div", { class: "rail-line" }, h("span", { class: "dot" }, v === "done" ? icon("ok") : null)),
        h("div", { class: "body" },
          i === nowStop ? h("div", { class: "nowtag" }, "Сейчас по плану") : null,
          s.sec ? h("div", { class: "secname" }, s.sec) : null,
          ph ? h("img", { class: "sph", src: ph.src, alt: ph.alt || s.name, loading: "lazy", width: ph.w, height: ph.h, style: ph.pos ? "object-position:" + ph.pos : null }) : null,
          ph && ph.author ? h("p", { class: "credit" }, "Фото: " + ph.author + ", ", ph.licurl ? ext(ph.licurl, ph.lic) : ph.lic, ph.page ? [" · ", ext(ph.page, "источник")] : null) : null,
          kind || s.price ? h("div", { class: "meta" }, kind, s.price ? h("span", { class: "price num" }, s.price) : null) : null,
          h("div", { class: "name" }, pl ? h("a", { href: "#/place/" + pl.id }, s.name) : s.name),
          s.note ? h("p", { class: "note" }, s.note) : null,
          s.rule ? h("p", { class: "rule" }, icon("alert"), h("span", null, s.rule)) : null,
          s.unv ? h("p", { class: "unv" }, h("b", null, "Не проверено. "), s.unv) : null,
          mapQ || s.links ? h("div", { class: "slinks" }, mapQ ? ext(gmaps(mapQ), [icon("map"), "На карте"]) : null, (s.links || []).map(function (l) { return ext(l[1], l[0]); })) : null,
          h("div", { class: "mark" },
            h("button", { type: "button", class: "btn", "data-v": "done", "aria-pressed": v === "done" ? "true" : "false", onclick: function () { setMark("done"); } }, icon("ok"), "Был"),
            h("button", { type: "button", class: "btn", "data-v": "skip", "aria-pressed": v === "skip" ? "true" : "false", onclick: function () { setMark("skip"); } }, icon("x"), "Пропустил"),
            null),
          s.next ? h("div", { class: "leg" }, icon("walk"), s.next) : null)
      ]);
      return li;
    }));

    var opts = d.options ? h("section", { class: "sec" }, h("h2", null, "Какой поезд"),
      h("div", { class: "opt" }, d.options.map(function (o) {
        return h("div", { class: "card" + (o.rec ? " rec" : "") },
          h("div", { class: "dayhead" }, h("h3", null, "Вариант " + o.k), o.rec ? h("span", { class: "pill ok" }, "Рекомендую") : null),
          h("p", { class: "num", style: "font-weight:600;margin:4px 0" }, o.train), h("p", { class: "mute", style: "margin:0" }, o.pro));
      })), h("p", { class: "small", style: "margin-top:8px" }, h("a", { href: "#/tickets" }, "Все поезда 30.12 и где купить"))) : null;

    var budget = h("section", { class: "sec" }, h("h2", null, "Бюджет дня"),
      h("div", { class: "card" },
        h("dl", { class: "kv" }, d.budget.map(function (b) { return [h("dt", null, b[0]), h("dd", { class: "num" }, b[1])]; })),
        h("div", { class: "total" }, h("span", null, "Итого без жилья"), h("b", null, d.total))));

    var pb = h("section", { class: "sec" }, h("h2", null, "План Б"),
      h("div", { class: "card" }, h("ul", { class: "planb" }, d.planB.map(function (x) { return h("li", null, h("b", null, x[0]), h("span", null, x[1])); }))));

    return [
      dayTabs(d.id),
      h("p", { class: "dayeyebrow", lang: "es" }, esDate(d.date)),
      nowStop >= 0 ? h("button", { type: "button", class: "btn primary jumpnow", onclick: function () { var el = document.querySelector(".stop.now"); if (el) el.scrollIntoView({ behavior: "smooth", block: "start" }); } }, icon("route"), "К текущей точке") : null,
      h("div", { class: "dayhead" }, h("h1", null, d.wd + " " + dl(d)), st ? h("span", { class: "pill " + st[1] }, st[0]) : null),
      h("h2", { style: "font-size:var(--t-lg);margin-bottom:8px" }, d.title),
      h("p", { class: "mute" }, d.intro),
      d.statusNote ? h("p", { class: "small", style: "margin:0 0 8px;font-weight:600" }, d.statusNote) : null,
      h("div", { class: "btns" }, d.maps.map(function (m, i) { return ext(m[1], [icon(i ? "walk" : "map"), d.maps.length > 1 ? m[0] : "Маршрут дня в Google Maps"], i || d.maps.length > 1 ? "btn" : "btn primary"); })),
      route, opts, budget, pb
    ];
  }

  function vMalaga() {
    var md = DAYS.filter(function (d) { return d.date >= "2026-12-30"; });
    return [h("h1", null, "Малага и Гибралтар"),
      h("p", { class: "mute", style: "margin-top:8px" }, "30.12 днём приезд в Малагу, 02.01 день в Гибралтаре, 03.01 утром вылет. Планы по дням с бюджетом и планом Б открываются ниже."),
      h("section", { class: "sec" }, h("h2", null, "Дни"),
        h("ul", { class: "menu" }, md.map(function (d) {
          return h("li", null, h("a", { href: "#/day/" + d.id }, icon(d.id === "02" || d.id === "03" ? "train" : "sunset"),
            h("span", null, h("b", null, d.wd + " " + dl(d) + " "), d.id === "30" ? "Вечер в Малаге: огни, проекция и таска" : d.title), icon("chev", "chev")));
        }))),
      h("section", { class: "sec" }, h("h2", null, "Дорога"),
        h("div", { class: "card" }, h("ul", { class: "planb" },
          h("li", null, h("b", null, "30.12"), h("span", null, "AVANT 15:20 → 17:33 до María Zambrano (на 13:08 мест нет). Запасной 17:07 → 19:13.")),
          h("li", null, h("b", null, "02.01 туда"), h("span", null, "Avanza 8:20 → 10:40 с Estación de Autobuses до Ла-Линеи. Билет куплен.")),
          h("li", null, h("b", null, "02.01 обратно"), h("span", null, "Avanza 19:45 → 22:00 из Ла-Линеи. Будь на остановке в 19:15.")),
          h("li", null, h("b", null, "03.01"), h("span", null, "Поезд C1 в 7:13 до аэропорта, Ryanair около 10:00. ", h("span", { class: "need" }, "Точное время рейса сверь в приложении")))))),
      h("section", { class: "sec" }, h("h2", null, "Праздники в эти дни"),
        h("div", { class: "card" }, h("ul", { class: "planb" },
          h("li", null, h("b", null, "31.12"), h("span", null, "В 21:30 на Plaza de la Constitución бесплатно раздают виноград, в полночь бой часов и концерт.")),
          h("li", null, h("b", null, "01.01"), h("span", null, "Выходной: музеи, собор, арена и супермаркеты закрыты. Воду и завтрак на 02.01 купи 31.12.")),
          h("li", null, h("b", null, "02.01"), h("span", null, "Гибралтар: суббота, твой обратный автобус в 19:45."))))),
      h("p", { class: "small mute", style: "margin-top:16px" }, "Праздничные часы крепостей, склепа и ресторанов не подтверждены. Проверь их за день до визита."),
      h("details", { class: "sec card" }, h("summary", null, "Запас: Гранада (не в плане)"),
        h("p", { class: "small mute" }, RESERVE.title + ". Часы и цены смотрели для 02.01, на другой день проверь заново."),
        h("ul", { class: "planb" }, RESERVE.stops.map(function (st) { return h("li", null, h("b", { class: "num" }, st.t), h("span", null, st.name + (st.price ? ", " + st.price : ""))); })))
    ];
  }

  function placeRow(p) {
    var ph = (PH[p.id] || [])[0];
    return h("li", null, h("a", { class: "prow" + (ph ? "" : " noph"), href: "#/place/" + p.id },
      ph ? h("div", { class: "th" }, h("img", { src: ph.thumb || ph.src, alt: "", loading: "lazy", width: 96, height: 80 })) : null,
      h("div", null, h("b", null, p.name),
        h("div", { class: "meta" }, verdictPill(p.verdict), h("span", null, p.day + ".12"), h("span", null, p.price.split(";")[0]))), ph ? null : icon("chev", "chev")));
  }

  var placeFilter = "all";
  function vPlaces() {
    var list = PLACES.filter(function (p) { return placeFilter === "all" || p.day === placeFilter || p.verdict === placeFilter; });
    function fb(v, t) { return h("button", { type: "button", class: "btn", "aria-pressed": placeFilter === v ? "true" : "false", onclick: function () { placeFilter = v; render(); } }, t); }
    return [h("h1", null, "Места"),
      h("p", { class: "mute", style: "margin-top:8px" }, PLACES.length + " мест Севильи. Цены и часы собраны " + CHECKED + ", у каждого места ссылка на источник."),
      h("div", { class: "filters", role: "group", "aria-label": "Фильтр" }, fb("all", "Все"), fb("28", "28.12"), fb("29", "29.12"), fb("30", "30.12"), fb("must", "Обязательно")),
      h("ul", { class: "plist" }, list.map(placeRow)),
      h("p", { class: "sec" }, h("a", { href: "#/tours", class: "btn block" }, icon("headph"), "Аудиоэкскурсии по местам"))];
  }

  function vPlace(id) {
    var p = placeById(id); if (!p) return vPlaces();
    var phs = PH[p.id] || [];
    var lead = phs.length ? h("div", { class: "placehero" }, h("img", { src: phs[0].src, alt: phs[0].alt || p.name, width: phs[0].w, height: phs[0].h, style: phs[0].pos ? "object-position:" + phs[0].pos : null })) : null;
    var leadCredit = phs.length && phs[0].author ? h("p", { class: "credit" }, "Фото: " + phs[0].author + ", ", phs[0].licurl ? ext(phs[0].licurl, phs[0].lic) : phs[0].lic) : null;
    var gal = phs.length > 1 ? h("div", { class: "gallery", role: "region", "aria-label": "Ещё фото" }, phs.slice(1).map(function (f) {
      return h("figure", null, h("img", { src: f.src, alt: f.alt || p.name, loading: "lazy", width: f.w, height: f.h }),
        f.author ? h("figcaption", null, "Фото: " + f.author + ", ", f.licurl ? ext(f.licurl, f.lic) : f.lic, f.page ? [", ", ext(f.page, "источник")] : null) : null);
    })) : null;
    function fact(ic, k, v) { return h("div", { class: "fact" }, icon(ic), h("div", null, h("div", { class: "k" }, k), h("div", null, v))); }
    var tour = p.tour ? TOURS.filter(function (t) { return t.id === p.tour; })[0] : null;
    return [lead, leadCredit, gal,
      h("div", { class: "placehead" }, h("div", { class: "dayhead" }, h("h1", null, p.name), verdictPill(p.verdict)), h("div", { class: "es" }, p.es)),
      h("div", { class: "btns" },
        ext(gmaps(p.es), [icon("map"), "Открыть в Google Maps"], "btn primary"),
        tour ? h("a", { class: "btn", href: "#/tours/" + tour.id }, icon("headph"), "Экскурсия") : null,
        h("a", { class: "btn", href: "#/day/" + p.day }, icon("route"), "В плане " + p.day + ".12")),
      h("section", { class: "card sec facts" },
        fact("clock", "Время визита", p.visit),
        fact("euro", "Цена", p.price),
        fact("cal", "Часы", p.hours),
        fact("sun", "Лучшее время", p.best),
        fact("ticket", "Бронь", p.booking),
        fact("users", "Очереди", p.queues),
        p.buy ? fact("ext", "Где купить", ext(p.buy.u, p.buy.t)) : null),
      h("section", { class: "card tip sec" }, h("p", { style: "margin:0" }, h("b", null, "Совет. "), p.tip)),
      h("section", { class: "card sec" }, h("h3", null, "План Б"), h("p", { style: "margin:0" }, p.planB)),
      h("p", { class: "src sec" }, "Данные собраны " + CHECKED + ". Источник для проверки: ",
        p.src.map(function (s, i) { return [i ? ", " : "", ext(s.u, s.t)]; }), ".")];
  }

  function vTours(id) {
    var rate = h("div", { class: "rate", role: "group", "aria-label": "Скорость речи" }, h("span", { class: "small mute" }, "Скорость:"),
      [0.9, 1, 1.15, 1.3].map(function (r) {
        return h("button", { type: "button", class: "btn", "aria-pressed": S.rate === r ? "true" : "false", onclick: function () { S.rate = r; save(); render(); } }, String(r).replace(".", ","));
      }));
    var rv = voicesFor("ru"), cur = voiceFor("ru");
    var voiceBox = h("div", { class: "card sec" },
      h("div", { class: "field" }, h("label", { for: "voiceSel" }, "Голос"),
        rv.length ? h("select", { id: "voiceSel", onchange: function (e) { S.voice = e.target.value; save(); stopSpeak(); speakParas(["Здравствуйте! Так звучит этот голос."], "ru-RU"); } },
          rv.map(function (v) { return h("option", { value: v.voiceURI || v.name, selected: cur && (v.voiceURI || v.name) === (cur.voiceURI || cur.name) ? true : null }, v.name + (voiceScore(v) >= 50 ? " · улучшенный" : "")); }))
          : h("p", { class: "need", style: "margin:0" }, "Русских голосов в системе нет.")),
      h("details", null, h("summary", { class: "small" }, "Голос звучит как робот? Как поставить красивый"),
        h("ul", { class: "small", style: "padding-left:20px;margin:8px 0 0" },
          h("li", null, "iPhone: Настройки → Универсальный доступ → Устно → Голоса → Русский → скачай «Милена (улучшенный)» или «Катя (улучшенный)». Потом перезапусти сайт и выбери голос в списке выше."),
          h("li", null, "Android: Настройки → Специальные возможности → Синтез речи → Google, установи русский голос высокого качества."),
          h("li", null, "Компьютер: в Chrome и Edge есть голоса Google и Microsoft Natural, они звучат лучше системных, но работают только с интернетом."))));
    var items = TOURS.map(function (t) {
      var paras = t.p.map(function (x) { return h("p", null, x); });
      var det = h("details", { class: "card tour", id: "t-" + t.id, open: id === t.id ? true : null },
        h("summary", null, icon("headph"), h("span", null, t.title), icon("chev", "chev")),
        h("div", { class: "in" },
          h("div", { class: "btns", style: "margin-bottom:12px" },
            h("button", { type: "button", class: "btn primary", onclick: function () { speakParas(paras, "ru-RU"); } }, icon("play"), "Слушать"),
            h("button", { type: "button", class: "btn", onclick: stopSpeak }, icon("stop"), "Стоп"),
            t.place ? h("a", { class: "btn", href: "#/place/" + t.place }, icon("pin"), "Карточка места") : null),
          paras));
      return det;
    });
    if (id) setTimeout(function () { var el = document.getElementById("t-" + id); if (el) el.scrollIntoView({ block: "start" }); }, 30);
    return [h("h1", null, "Экскурсии"),
      h("p", { class: "mute", style: "margin-top:8px" }, "Открой место и нажми «Слушать»: текст прочитает голос телефона. Работает без интернета, если в системе есть русский голос. Рассказ основан на общеизвестных фактах, спорное помечено словами «по легенде». Даты и цифры в рассказах с источниками не сверены, проверяй на месте."),
      voiceBox, rate, h("div", { class: "stack sec" }, items)];
  }

  /* ---------- карта-схема без тайлов ---------- */
  var BOUNDS = { w: -6.0105, e: -5.9805, n: 37.4060, s: 37.3680 };
  var K = 0.794; /* cos(37,4°) */
  var MW = 600, MH = Math.round(MW * (BOUNDS.n - BOUNDS.s) / ((BOUNDS.e - BOUNDS.w) * K));
  function px(lat, lng) { return [(lng - BOUNDS.w) / (BOUNDS.e - BOUNDS.w) * MW, (BOUNDS.n - lat) / (BOUNDS.n - BOUNDS.s) * MH]; }
  function vMap() {
    var NS = "http://www.w3.org/2000/svg";
    function sv(tag, attrs) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); return e; }
    var svg = sv("svg", { viewBox: "0 0 " + MW + " " + MH, role: "img", "aria-label": "Схема Севильи с местами по дням" });
    var river = [[37.4065, -6.0058], [37.398, -6.0046], [37.392, -6.0031], [37.386, -6.0018], [37.3824, -5.9981], [37.377, -5.9952], [37.370, -5.9942], [37.362, -5.9962], [37.355, -6.0002]];
    svg.appendChild(sv("path", { class: "map-river", d: "M" + river.map(function (p) { return px(p[0], p[1]).map(function (v) { return v.toFixed(1); }).join(" "); }).join(" L") }));
    var rl = px(37.3735, -5.9958); var t = sv("text", { x: rl[0] - 8, y: rl[1], class: "map-lbl", "text-anchor": "end" }); t.textContent = "Гвадалквивир"; svg.appendChild(t);
    var tri = px(37.3815, -6.0070); t = sv("text", { x: tri[0], y: tri[1], class: "map-lbl", "text-anchor": "middle" }); t.textContent = "Триана"; svg.appendChild(t);
    var n = 0, legendList = [];
    ["28", "29"].forEach(function (dId) {
      var d = dayById(dId), pts = [];
      d.stops.forEach(function (s) { if (s.place) { var p = placeById(s.place); pts.push(px(p.lat, p.lng)); } });
      svg.appendChild(sv("path", { class: "map-route d" + dId, d: "M" + pts.map(function (q) { return q[0].toFixed(1) + " " + q[1].toFixed(1); }).join(" L") }));
    });
    PLACES.forEach(function (p) {
      n++; var q = px(p.lat, p.lng);
      var inside = p.lat < BOUNDS.n && p.lat > BOUNDS.s && p.lng > BOUNDS.w && p.lng < BOUNDS.e;
      var g = sv("g", { class: "map-pin d" + p.day, tabindex: "0", role: "link", "aria-label": n + ". " + p.name });
      g.appendChild(sv("circle", { cx: q[0].toFixed(1), cy: q[1].toFixed(1), r: 17 }));
      var tx = sv("text", { x: q[0].toFixed(1), y: q[1].toFixed(1) }); tx.textContent = String(n); g.appendChild(tx);
      function go() { nav("#/place/" + p.id); }
      g.addEventListener("click", go); g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
      if (inside) svg.appendChild(g);
      legendList.push(h("li", null, h("span", { class: "n", style: "background:var(" + (p.day === "28" ? "--terra" : p.day === "29" ? "--azulejo" : "--ink-2") + ")" }, String(n)),
        h("a", { href: "#/place/" + p.id }, p.name, inside ? null : h("span", { class: "small mute" }, " · за краем схемы, 5,6 км к юго-западу")), h("span", { style: "display:flex" }, h("button", { type: "button", class: "iconbtn", "aria-label": "Показать на карте выше: " + p.name, onclick: function () { window.__mapSel(p.id); } }, icon("map")),
          ext(gmaps(p.es), [icon("ext"), h("span", { class: "sr" }, "Открыть в приложении Google Maps")], "iconbtn"))));
    });
    /* живая Google-карта: встраивание по запросу, без ключа и без скриптов на странице */
    function embedSrc(q, z) { return "https://maps.google.com/maps?q=" + encodeURIComponent(q) + "&z=" + (z || 16) + "&hl=ru&output=embed"; }
    var gbox = h("div", { class: "gmap" });
    function showG(q, z) {
      if (navigator.onLine === false) { gbox.replaceChildren(h("div", { class: "off" }, icon("cloud"), h("p", null, "Google-карта работает только с интернетом. Ниже схема, она открывается без сети."))); return; }
      gbox.replaceChildren(h("iframe", { src: embedSrc(q, z), title: "Google Maps: " + q, loading: "lazy", referrerpolicy: "no-referrer-when-downgrade", allowfullscreen: true }));
    }
    var sel = h("select", { "aria-label": "Что показать на карте", onchange: function (e) {
      var v = e.target.value; if (v === "_all") showG("Sevilla, casco antiguo", 14); else if (v.indexOf("q:") === 0) showG(v.slice(2), 17); else { var p = placeById(v); showG(p.es, 17); }
    } }, h("option", { value: "_all" }, "Весь центр Севильи"),
      DAYS.slice(0, 2).map(function (d) {
        return h("optgroup", { label: d.id + ".12" }, PLACES.filter(function (p) { return p.day === d.id; }).map(function (p) { return h("option", { value: p.id }, p.name); }));
      }),
      h("optgroup", { label: "30.12" }, PLACES.filter(function (p) { return p.day === "30"; }).map(function (p) { return h("option", { value: p.id }, p.name); })),
      [["Малага", function (q) { return /Málaga|AGP/.test(q); }], ["Гибралтар", function (q) { return /Gibraltar|La Línea/.test(q); }]].map(function (g) {
        var seen = {};
        return h("optgroup", { label: g[0] }, DAYS.map(function (d) { return d.stops.filter(function (st) { if (!st.q || !g[1](st.q) || seen[st.q]) return false; seen[st.q] = 1; return true; }).map(function (st) { return h("option", { value: "q:" + st.q }, dl(d) + " · " + st.name); }); }));
      }));
    showG("Sevilla, casco antiguo", 14);
    window.__mapSel = function (id) { sel.value = id; var p = placeById(id); showG(p.es, 17); gbox.scrollIntoView({ block: "start", behavior: "smooth" }); };

    return [h("h1", null, "Карта"),
      h("div", { class: "field sec", style: "margin-top:16px" }, sel),
      gbox,
      h("p", { class: "small mute", style: "margin-top:8px" }, "Живая карта Google, нужен интернет. Пеший маршрут дня откроется кнопкой ниже в приложении Google Maps."),
      h("section", { class: "sec" }, h("h2", null, "Пешие маршруты по дням"),
        h("div", { class: "stack" }, DAYS.map(function (d) { return d.maps.map(function (m) { return ext(m[1], [icon("walk"), dl(d) + ": " + (d.maps.length > 1 ? m[0] : d.title)], "btn block"); }); }))),
      h("section", { class: "sec" }, h("h2", null, "Схема без интернета"),
      h("p", { class: "mute" }, "Работает офлайн, расстояния примерные. Нажми на номер, чтобы открыть карточку места."),
      h("div", { class: "mapwrap" }, svg,
        h("div", { class: "legend" },
          h("span", null, h("i", { style: "background:var(--terra)" }), "28.12"),
          h("span", null, h("i", { style: "background:var(--azulejo)" }), "29.12"),
          h("span", null, h("i", { style: "background:var(--ink-2)" }), "30.12")))),
      h("section", { class: "sec" }, h("h2", null, "Все точки"), h("ul", { class: "maplist" }, legendList))];
  }

  /* ---------- билеты и брони ---------- */
  function vTickets() {
    var trains = h("div", { class: "tbl" }, h("table", null,
      h("thead", null, h("tr", null, ["Отпр.", "Приб.", "В пути", "Поезд", "Цена", ""].map(function (x) { return h("th", { scope: "col" }, x); }))),
      h("tbody", null, TRAINS.rows.map(function (r) {
        return h("tr", { class: r[0] === "15:20" ? "hl" : null }, r.map(function (c) { return h("td", null, c); }));
      }))));
    var tickets = h("ul", { class: "planb" }, TICKETS.map(function (t) {
      return h("li", null, h("b", null, t[0], h("br"), h("span", { class: "num mute", style: "font-weight:400" }, t[1])),
        h("span", null, t[3] ? ext(t[3], t[2]) : null, t[3] ? h("br") : null, t[4]));
    }));
    return [h("h1", null, "Билеты и брони"),
      h("section", { class: "sec" }, h("h2", null, "Мои брони"),
        h("p", { class: "mute" }, "Коды, QR и PDF билетов хранятся только в памяти этого телефона и открываются без интернета. На сайт они не попадают."),
        h("a", { class: "btn primary block", href: "#/vault" }, icon("lock"), "Открыть мои брони")),
      h("section", { class: "sec" }, h("h2", null, "Перелёты и жильё"),
        h("div", { class: "card" }, h("ul", { class: "planb" },
          h("li", null, h("b", null, "Туда"), h("span", null, "28.12, прилёт 12:15 в Севилью (SVQ). ", h("span", { class: "need" }, "Номер рейса впиши в «Мои брони»"))),
          h("li", null, h("b", null, "Обратно"), h("span", null, "03.01, вс, Ryanair из Малаги (AGP), около 10:00. ", h("span", { class: "need" }, "Точное время и номер рейса сверь в приложении и впиши в «Мои брони»"))),
          h("li", null, h("b", null, "Севилья"), h("span", null, TRIP.stay.name + ", " + TRIP.stay.addr + ". " + TRIP.stay.note)),
          h("li", null, h("b", null, "Малага"), h("span", null, "30.12 вечером заселение. ", h("span", { class: "need" }, "Адрес и время заселения впиши в «Мои брони»: на сайт они не попадают")))))),
      h("section", { class: "sec" }, h("h2", null, "Поезд Севилья → Малага, 30.12"),
        h("p", { class: "small mute" }, "Санта-Хуста → Мария Самбрано. " + TRAINS.src + " Покупка только на ", ext("https://www.renfe.com", "renfe.com"), "."),
        trains),
      h("section", { class: "sec" }, h("h2", null, "Гибралтар, 02.01: дорога"),
        h("div", { class: "card" }, h("ul", { class: "planb" },
          h("li", null, h("b", null, "Туда"), h("span", null, "Автобус Avanza 8:20 → 10:40 до Ла-Линеи, куплен. Будь на вокзале к 7:50.")),
          h("li", null, h("b", null, "Обратно"), h("span", null, "Автобус 19:45 → 22:00, куплен. Будь на остановке в 19:15.")),
          h("li", null, h("b", null, "Аэропорт 03.01"), h("span", null, "Поезд C1 от María Zambrano в 7:13, запасной 7:53, ~8 минут в пути."))))),
      h("section", { class: "sec" }, h("h2", null, "Входные билеты"), h("p", { class: "mute" }, TICKETS_NOTE), h("div", { class: "card" }, tickets)),
      h("section", { class: "sec" }, h("h2", null, "Комбо-билеты"),
        h("p", null, h("b", null, COMBO.verdict)),
        h("div", { class: "card" }, h("ul", { class: "planb" }, COMBO.rows.map(function (r) {
          return h("li", null, h("b", null, r[0], h("br"), h("span", { class: "num mute", style: "font-weight:400" }, r[1])),
            h("span", null, r[2], h("br"), h("span", { class: "pill " + r[4], style: "margin-top:6px" }, r[3])));
        }))),
        h("p", { class: "small mute", style: "margin-top:8px" }, COMBO.note))];
  }

  /* ---------- хранилище броней (IndexedDB, только устройство) ---------- */
  var DB;
  function db() {
    return new Promise(function (res, rej) {
      if (DB) return res(DB);
      var r; try { r = indexedDB.open("trip-vault", 1); } catch (e) { return rej(e); }
      r.onupgradeneeded = function () { r.result.createObjectStore("items", { keyPath: "id" }); };
      r.onsuccess = function () { DB = r.result; res(DB); }; r.onerror = function () { rej(r.error); };
    });
  }
  function vaultAll() { return db().then(function (d) { return new Promise(function (res) { var q = d.transaction("items").objectStore("items").getAll(); q.onsuccess = function () { res(q.result || []); }; }); }); }
  function vaultPut(it) { return db().then(function (d) { return new Promise(function (res) { var t = d.transaction("items", "readwrite"); t.objectStore("items").put(it); t.oncomplete = res; }); }); }
  function vaultDel(id) { return db().then(function (d) { return new Promise(function (res) { var t = d.transaction("items", "readwrite"); t.objectStore("items").delete(id); t.oncomplete = res; }); }); }

  function vVault() {
    var listEl = h("div", { class: "stack" }, h("p", { class: "mute" }, "Загружаю…"));
    var urls = [];
    function draw() {
      vaultAll().then(function (items) {
        urls.forEach(URL.revokeObjectURL); urls = [];
        items.sort(function (a, b) { return (a.when || "").localeCompare(b.when || ""); });
        if (!items.length) { listEl.replaceChildren(h("div", { class: "card empty" }, icon("ticket"), h("p", null, "Пока пусто. Добавь бронь жилья, билет на поезд или QR входного билета."))); return; }
        listEl.replaceChildren.apply(listEl, items.map(function (it) {
          var url = it.file ? URL.createObjectURL(it.file) : null; if (url) urls.push(url);
          var isImg = it.file && /^image\//.test(it.file.type);
          return h("div", { class: "card vitem" },
            h("div", { class: "dayhead" }, h("h3", null, it.title), it.when ? h("span", { class: "pill mute" }, it.when) : null),
            it.code ? h("div", { class: "code" }, it.code) : null,
            it.note ? h("p", { class: "mute", style: "margin:0" }, it.note) : null,
            isImg ? h("img", { src: url, alt: "Вложение: " + it.title }) : null,
            h("div", { class: "btns" },
              h("button", { type: "button", class: "btn primary", onclick: function () { showBig(it.code || it.title, it.code ? it.title : it.note, isImg ? url : null); } }, icon("eye"), "Показать"),
              it.file && !isImg ? h("a", { class: "btn", href: url, target: "_blank", rel: "noopener noreferrer" }, icon("ext"), "Открыть файл") : null,
              h("button", { type: "button", class: "btn", onclick: function () {
                if (!it.confirm) { it.confirm = true; this.textContent = "Нажми ещё раз, чтобы удалить"; return; }
                vaultDel(it.id).then(draw);
              } }, icon("trash"), "Удалить")));
        }));
      }).catch(function () { listEl.replaceChildren(h("p", { class: "need" }, "Хранилище недоступно в этом браузере (возможно, приватный режим).")); });
    }
    var form = h("form", { class: "card", onsubmit: function (e) {
      e.preventDefault();
      var f = e.target, file = f.file.files[0] || null;
      if (!f.title.value.trim()) { f.title.focus(); f.title.setAttribute("aria-invalid", "true"); return; }
      if (file && file.size > 15 * 1024 * 1024) { toast("Файл больше 15 МБ, сожми его"); return; }
      vaultPut({ id: String(Date.now()), title: f.title.value.trim(), code: f.code.value.trim(), when: f.when.value.trim(), note: f.note.value.trim(), file: file })
        .then(function () { f.reset(); toast("Сохранено на телефоне"); draw(); });
    } },
      h("h3", null, "Добавить"),
      h("div", { class: "field" }, h("label", { for: "v-t" }, "Что это"), h("input", { id: "v-t", name: "title", placeholder: "Например, Алькасар 29.12", required: true, autocomplete: "off" })),
      h("div", { class: "field" }, h("label", { for: "v-c" }, "Код брони или номер билета"), h("input", { id: "v-c", name: "code", autocomplete: "off", inputmode: "text" })),
      h("div", { class: "field" }, h("label", { for: "v-w" }, "Когда"), h("input", { id: "v-w", name: "when", placeholder: "29.12 9:30", autocomplete: "off" })),
      h("div", { class: "field" }, h("label", { for: "v-n" }, "Заметка"), h("textarea", { id: "v-n", name: "note" })),
      h("div", { class: "field" }, h("label", { for: "v-f" }, "Скриншот, QR или PDF"), h("input", { id: "v-f", name: "file", type: "file", accept: "image/*,application/pdf" })),
      h("button", { class: "btn primary block", type: "submit" }, icon("plus"), "Сохранить на телефоне"));
    draw();
    return [h("h1", null, "Мои брони"),
      h("p", { class: "mute", style: "margin-top:8px" }, "Всё хранится только в этом браузере на этом устройстве. Если очистишь данные сайта, записи пропадут; оригиналы держи в почте."),
      listEl, h("div", { class: "sec" }, form)];
  }

  function vBudget() {
    return [h("h1", null, "Бюджет"),
      h("p", { class: "mute", style: "margin-top:8px" }, "В евро, по категориям. Жильё оплачено в брони, суммы нет."),
      h("div", { class: "tbl sec" }, h("table", null,
        h("thead", null, h("tr", null, h("th", { scope: "col" }, "День"), BUDGET.cols.map(function (c) { return h("th", { scope: "col" }, c); }))),
        h("tbody", null, BUDGET.rows.map(function (r) {
          return h("tr", null, r.map(function (c, i) { return h("td", { class: c.indexOf("[нужно") === 0 ? "need" : null }, i === 5 ? h("b", null, c) : c); }));
        })))),
      h("div", { class: "card sec" }, h("div", { class: "total", style: "border:0;margin:0;padding:0" }, h("span", null, "Итого известное"), h("b", null, BUDGET.sum)),
        h("p", { class: "small mute", style: "margin:8px 0 0" }, BUDGET.total + ". Сувениры не считались.")),
      h("section", { class: "card tip sec" }, h("p", { style: "margin:0" }, h("b", null, "Как сэкономить. "), BUDGET.save.replace("Экономия: ", "")))];
  }

  function vInfo() {
    var addrs = h("div", null, ADDRESSES.map(function (a) {
      return h("div", { class: "addr" }, h("div", null, h("div", { class: "es" }, a[1]), h("div", { class: "small mute" }, a[0])),
        h("button", { type: "button", class: "btn", onclick: function () { showBig(a[1], a[0]); } }, icon("eye"), "Таксисту"));
    }));
    var phr = h("div", null, PHRASES.map(function (p) {
      return h("div", { class: "phr" }, h("div", null, h("b", { lang: "es" }, p[0]), h("span", { class: "mute" }, p[1])),
        h("button", { type: "button", class: "iconbtn", "aria-label": "Произнести: " + p[0], onclick: function () { speakParas([p[0]], "es-ES"); } }, icon("play")));
    }));
    function blk(t, body) { return h("section", { class: "sec" }, h("h2", null, t), h("div", { class: "card" }, body)); }
    return [h("h1", null, "Практика"),
      blk("Адреса для таксиста", addrs),
      blk("Фразы", phr),
      blk("Деньги и связь", h("ul", { class: "planb" },
        h("li", null, h("b", null, "Оплата"), h("span", null, "Карты принимают почти везде, наличные нужны для мелочи.")),
        h("li", null, h("b", null, "Чаевые"), h("span", null, "Необязательны. За хороший сервис 5–10%.")),
        h("li", null, h("b", null, "Розетки"), h("span", null, "Типы C и F, 230 В.")),
        h("li", null, h("b", null, "Связь"), h("span", null, "Для абонента из ЕС проверь роуминг, иначе купи eSIM до вылета.")))),
      blk("Документы", h("p", { style: "margin:0" }, "Паспорт или ID гражданина Греции (ЕС), виза не нужна. Страховка EHIC, проверь срок. При заселении спросят паспорт.")),
      blk("Праздничные дни", h("ul", { class: "planb" },
        h("li", null, h("b", null, "31.12"), h("span", null, "Сокращённый день: многие места закрываются рано. Teatro Romano и Museo de Málaga закрыты.")),
        h("li", null, h("b", null, "01.01"), h("span", null, "Общенациональный выходной: музеи, собор, арена и супермаркеты закрыты. Еду купи 31.12.")),
        h("li", null, h("b", null, "02.01"), h("span", null, "Гибралтар: возьми документ, обратный автобус из Ла-Линеи в 19:45."))))];
  }

  function vSOS() {
    return [h("h1", null, "Безопасность"),
      h("div", { class: "sec" }, h("a", { class: "big112", href: "tel:112" }, icon("phone"), "112"),
        h("p", { class: "small mute", style: "margin-top:8px" }, "Единый номер экстренных служб в ЕС: полиция, скорая, пожарные. Звонок бесплатный, говорят по-английски.")),
      h("section", { class: "sec" }, h("h2", null, "Где я живу"),
        h("div", { class: "card" }, h("div", { class: "addr" }, h("div", null, h("div", { class: "es" }, TRIP.stay.addr), h("div", { class: "small mute" }, "Севилья, " + TRIP.stay.name)),
          h("button", { type: "button", class: "btn", onclick: function () { showBig(TRIP.stay.addr, "Апартаменты в Севилье"); } }, icon("eye"), "Показать")),
          h("p", { class: "need small", style: "margin:8px 0 0" }, "Адрес жилья в Малаге держи в «Мои брони»: он хранится только на этом телефоне"))),
      h("section", { class: "sec" }, h("h2", null, "Посольство Греции"),
        h("div", { class: "card" }, h("p", null, "Посольство Греции в Мадриде. Адрес и телефон я не проверял: найди их заранее на сайте МИД Греции и добавь в «Мои брони»."),
          ext("https://www.mfa.gr", [icon("ext"), "mfa.gr"], "btn"))),
      h("section", { class: "sec" }, h("h2", null, "Типичные уловки"),
        h("div", { class: "card" }, h("ul", { class: "planb" },
          h("li", null, h("b", null, "Розмарин"), h("span", null, "У собора и в Санта-Крусе дарят веточку розмарина, потом просят деньги. Не бери.")),
          h("li", null, h("b", null, "Карманники"), h("span", null, "У Хиральды и в автобусе EA из аэропорта.")),
          h("li", null, h("b", null, "Такси"), h("span", null, "Садись только в такси со счётчиком. Из аэропорта тариф фиксированный."))))),
      h("section", { class: "sec" }, h("h2", null, "Страховка"),
        h("div", { class: "card" }, h("p", { style: "margin:0" }, "Карта EHIC даёт госмедицину Испании на тех же условиях, что у местных. Проверь срок действия. Номер полиса и телефон страховой добавь в «Мои брони».")))];
  }

  function vCheck() {
    var done = CHECKS.filter(function (c, i) { return S.checks[i]; }).length;
    return [h("h1", null, "Проверить перед поездкой"),
      h("p", { class: "mute", style: "margin-top:8px" }, "Отмечено " + done + " из " + CHECKS.length + ". Галочки сохраняются на этом телефоне вместе с датой."),
      h("div", { class: "card sec" }, h("ul", { class: "chk" }, CHECKS.map(function (c, i) {
        var v = S.checks[i];
        return h("li", null, h("label", null,
          h("input", { type: "checkbox", checked: v ? true : null, onchange: function (e) {
            if (e.target.checked) S.checks[i] = new Date().toLocaleDateString("ru-RU"); else delete S.checks[i];
            save(); render();
          } }),
          h("span", null, h("span", { class: "w" }, c[0]), h("span", { class: "s" }, "Источник: " + c[1] + (v ? " · отмечено " + v : "")))));
      })))];
  }

  function vMore() {
    var items = [["#/tours", "headph", "Экскурсии"], ["#/tickets", "ticket", "Билеты и брони"], ["#/vault", "lock", "Мои брони"], ["#/budget", "wallet", "Бюджет"],
      ["#/info", "info", "Практика"], ["#/sos", "sos", "Безопасность и SOS"], ["#/check", "check", "Проверить перед поездкой"], ["#/malaga", "sunset", "Малага"], ["#/search", "search", "Поиск"], ["#/print", "print", "Весь путеводитель для печати"]];
    return [h("h1", null, "Ещё"),
      h("ul", { class: "menu sec" }, items.map(function (x) { return h("li", null, h("a", { href: x[0] }, icon(x[1]), x[2], icon("chev", "chev"))); })),
      h("section", { class: "sec" }, h("h2", null, "Как пользоваться"),
        h("div", { class: "card" }, h("p", null, "Открой сайт на телефоне один раз с интернетом и добавь на главный экран (в меню браузера «На экран Домой» или «Установить»). После этого всё работает без сети."),
          h("button", { type: "button", class: "btn", id: "themeAuto", onclick: function () { S.theme = "auto"; save(); applyTheme(); toast("Тема как в системе"); } }, icon("sun"), "Тема как в системе"))),
      h("p", { class: "foot" }, "Данные собраны " + CHECKED + ". Шрифты: Google Fonts (Yeseva One, Golos Text). Фото из плана поездки.")];
  }

  /* ---------- поиск ---------- */
  var IDX;
  function buildIndex() {
    IDX = [];
    PLACES.forEach(function (p) { IDX.push({ t: p.name, s: p.es + " " + p.tip + " " + p.hours, k: "Место", href: "#/place/" + p.id }); });
    TOURS.forEach(function (t) { IDX.push({ t: t.title, s: t.p.join(" "), k: "Экскурсия", href: "#/tours/" + t.id }); });
    PHRASES.forEach(function (p) { IDX.push({ t: p[0], s: p[1], k: "Фраза", href: "#/info" }); });
    ADDRESSES.forEach(function (a) { IDX.push({ t: a[0], s: a[1], k: "Адрес", href: "#/info" }); });
    DAYS.forEach(function (d) { d.stops.forEach(function (s) { IDX.push({ t: s.name, s: dl(d) + " " + s.t + " " + (s.note || ""), k: "План " + dl(d), href: "#/day/" + d.id }); }); });
    CHECKS.forEach(function (c) { IDX.push({ t: c[0], s: c[1], k: "Проверить", href: "#/check" }); });
  }
  function norm(x) { return x.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ё/g, "е"); }
  var lastQ = "";
  function vSearch() {
    if (!IDX) buildIndex();
    var res = h("ul", { class: "res", "aria-live": "polite" });
    function run(q) {
      lastQ = q; var nq = norm(q.trim());
      if (nq.length < 2) { res.replaceChildren(h("li", { class: "mute" }, "Ищу по местам, экскурсиям, фразам, адресам и плану. Например: «Алькасар», «счёт», «поезд»")); return; }
      var out = IDX.filter(function (x) { return norm(x.t + " " + x.s).indexOf(nq) >= 0; }).slice(0, 40);
      if (!out.length) { res.replaceChildren(h("li", { class: "mute" }, "Ничего не нашлось по «" + q + "». Попробуй короче или по-испански.")); return; }
      res.replaceChildren.apply(res, out.map(function (x) {
        var nt = norm(x.t), i = nt.indexOf(nq);
        var title = i >= 0 ? [x.t.slice(0, i), h("mark", null, x.t.slice(i, i + nq.length)), x.t.slice(i + nq.length)] : x.t;
        return h("li", null, h("a", { href: x.href }, h("small", null, x.k), h("span", null, title)));
      }));
    }
    var inp = h("input", { type: "search", placeholder: "Место, фраза, адрес", "aria-label": "Поиск", value: lastQ, enterkeyhint: "search", oninput: function (e) { run(e.target.value); } });
    run(lastQ);
    setTimeout(function () { inp.focus(); }, 50);
    return [h("h1", null, "Поиск"), h("div", { class: "searchbox sec" }, icon("search"), inp), res];
  }

  /* ---------- печать ---------- */
  function vPrint() {
    var parts = [h("div", { class: "btns noprint" }, h("button", { type: "button", class: "btn primary", onclick: function () { window.print(); } }, icon("print"), "Печать или сохранить в PDF")),
      h("h1", { style: "margin-top:16px" }, TRIP.title + ", " + TRIP.dates)];
    DAYS.forEach(function (d) { parts.push(h("div", { class: "pbreak sec" }, vDay(d.id).slice(1))); });
    parts.push(h("div", { class: "pbreak sec" }, vTickets()));
    parts.push(h("div", { class: "pbreak sec" }, vBudget()));
    parts.push(h("div", { class: "pbreak sec" }, h("h1", null, "Места"), PLACES.map(function (p) { return h("div", { class: "sec" }, vPlace(p.id).slice(1)); })));
    parts.push(h("div", { class: "pbreak sec" }, vInfo()));
    parts.push(h("div", { class: "pbreak sec" }, vSOS()));
    parts.push(h("div", { class: "pbreak sec" }, vCheck()));
    return parts;
  }

  /* ---------- роутер ---------- */
  var CUR = (function () { try { return /^#\//.test(location.hash) ? location.hash : "#/"; } catch (e) { return "#/"; } })(), STACK = [], URLSYNC = true;
  function nav(h2) {
    if (!h2 || h2 === "#") return;
    if (h2.indexOf("#/") !== 0) { var el = document.getElementById(h2.slice(1)); if (el) el.scrollIntoView(); return; }
    if (h2 === CUR) { render(); return; }
    STACK.push(CUR); CUR = h2;
    if (URLSYNC) { try { history.pushState(null, "", h2); } catch (e) { URLSYNC = false; } }
    render();
  }
  function goBack() {
    if (URLSYNC && STACK.length) { try { history.back(); return; } catch (e) { URLSYNC = false; } }
    CUR = STACK.length ? STACK.pop() : "#/"; render();
  }
  var TITLES = { "": "Сегодня", day: "План", malaga: "Малага и Гибралтар", places: "Места", place: "Место", tours: "Экскурсии", map: "Карта", tickets: "Билеты", vault: "Мои брони", budget: "Бюджет", info: "Практика", sos: "Безопасность", check: "Проверить", more: "Ещё", search: "Поиск", print: "Печать" };
  var lastHash = null;
  function render() {
    var hash = CUR;
    var parts = hash.replace(/^#\/?/, "").split("/");
    var r = parts[0] || "", arg = parts[1] ? decodeURIComponent(parts[1]) : null;
    var view;
    switch (r) {
      case "day": view = vDay(arg || todayDayId() || "28"); break;
      case "malaga": view = vMalaga(); break;
      case "places": view = vPlaces(); break;
      case "place": view = vPlace(arg); break;
      case "tours": view = vTours(arg); break;
      case "map": view = vMap(); break;
      case "tickets": view = vTickets(); break;
      case "vault": view = vVault(); break;
      case "budget": view = vBudget(); break;
      case "info": view = vInfo(); break;
      case "sos": view = vSOS(); break;
      case "check": view = vCheck(); break;
      case "more": view = vMore(); break;
      case "search": view = vSearch(); break;
      case "print": view = vPrint(); break;
      default: view = vHome(); r = "";
    }
    var title = r === "place" && placeById(arg) ? placeById(arg).name : r === "day" && arg && dayById(arg) ? dl(dayById(arg)) : TITLES[r];
    var main = $("#main"), y = window.scrollY, same = hash === lastHash;
    var wrap = h("div", { class: same ? "" : "view" }, view);
    main.replaceChildren(wrap);
    setActive(r === "" ? "#/" : "#/" + parts.join("/"), title);
    if (same) window.scrollTo(0, y);
    else { window.scrollTo(0, 0); if (lastHash !== null) main.focus({ preventScroll: true }); stopSpeak(); }
    lastHash = hash;
  }

  buildShell(); applyTheme();
  /* Свой роутер: работает и по ссылке, и внутри дневника (iframe/srcdoc), где адрес страницы менять нельзя */
  document.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    e.preventDefault(); nav(a.getAttribute("href"));
  });
  function fromUrl() { var x = ""; try { x = location.hash; } catch (e) {} if (x && x.indexOf("#/") === 0 && x !== CUR) { CUR = x; render(); } }
  window.addEventListener("hashchange", fromUrl);
  window.addEventListener("popstate", function () { if (STACK.length) STACK.pop(); fromUrl(); });
  render();

  try {
    if (/^https?:$/.test(location.protocol) && "serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(function () {});
  } catch (e) { /* встроенный просмотр без доступа к service worker: сайт работает и так */ }
})();
