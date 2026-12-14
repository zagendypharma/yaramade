/* صنع بحب — أدوات واجهة مشتركة: فلاتر كاتيجوري، مشاركة، زر طلب ثابت، تنضيف الكابشنات */
(function () {
  "use strict";

  /* ---------- نصوص الكابشنات ---------- */
  function cleanText(t) {
    if (!t) return "";
    var s = String(t);
    /* سطور تعليمات النشر اللي مش من كلام يارا */
    s = s.replace(/^.*هاشتاقات مقترحة.*$/gim, " ");
    /* الهاشتاجات */
    s = s.replace(/(^|\s)#[^\s#]+/g, " ");
    /* علامات تنصيص حوالين النص */
    s = s.replace(/^[\s"'«»“”]+/, "").replace(/[\s"'«»“”]+$/, "");
    s = s.replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").replace(/\s+\n/g, "\n").trim();
    return s;
  }

  function splitCaption(t) {
    var raw = String(t || "");
    var tags = raw.match(/#[^\s#]+/g) || [];
    var seen = {}, uniq = [];
    tags.forEach(function (g) { if (!seen[g]) { seen[g] = 1; uniq.push(g); } });
    return { body: cleanText(raw), tags: uniq };
  }

  function excerpt(t, n) {
    var s = cleanText(t).replace(/\s+/g, " ");
    n = n || 110;
    if (s.length <= n) return s;
    var cut = s.slice(0, n);
    var sp = cut.lastIndexOf(" ");
    if (sp > n * 0.6) cut = cut.slice(0, sp);
    return cut.replace(/[،,.;:!؟]+$/, "") + "…";
  }

  /* ---------- كاتيجوري من الاسم ---------- */
  function catOf(name) {
    var n = String(name || "");
    if (/أطفال|اطفال|بيبي/.test(n)) return "kids";
    if (/شال|شيلان|سكارف/.test(n)) return "shawls";
    if (/^مكرمية/.test(n)) return "macrame";
    if (/شنط|شنطة|حقيبة|كلاتش|جراب/.test(n)) return "bags";
    if (/مكرمية/.test(n)) return "macrame";
    return "other";
  }

  /* ---------- توست ---------- */
  function toast(msg) {
    var t = document.getElementById("toast");
    if (!t) { return; }
    t.textContent = msg;
    t.classList.add("on");
    clearTimeout(t._h);
    t._h = setTimeout(function () { t.classList.remove("on"); }, 2800);
  }

  /* ---------- زر واتساب ---------- */
  function setWa(url) {
    if (!url) return;
    document.querySelectorAll("[data-wa-link]").forEach(function (a) {
      a.href = url;
      a.removeAttribute("aria-disabled");
    });
  }

  /* ---------- فلاتر ---------- */
  function initChips(opts) {
    var bar = document.querySelector(opts.barSel);
    if (!bar) return null;
    var empty = opts.emptyId ? document.getElementById(opts.emptyId) : null;

    function items() { return Array.prototype.slice.call(document.querySelectorAll(opts.itemSel)); }
    function labelOf(el) {
      var n = el.querySelector(opts.labelSel);
      return n ? n.textContent : (el.getAttribute("aria-label") || "");
    }
    function tag() {
      items().forEach(function (el) {
        if (!el.getAttribute("data-cat")) el.setAttribute("data-cat", catOf(labelOf(el)));
      });
    }
    function counts() {
      var c = { all: 0 };
      items().forEach(function (el) {
        var k = el.getAttribute("data-cat") || "other";
        c.all++;
        c[k] = (c[k] || 0) + 1;
      });
      return c;
    }
    function apply(k) {
      var shown = 0;
      items().forEach(function (el) {
        var hide = k !== "all" && (el.getAttribute("data-cat") || "other") !== k;
        el.classList.toggle("hide", hide);
        if (!hide) shown++;
      });
      if (empty) empty.hidden = shown > 0;
    }
    function activate(k) {
      Array.prototype.forEach.call(bar.querySelectorAll(".chip"), function (ch) {
        var on = ch.getAttribute("data-cat") === k;
        ch.classList.toggle("on", on);
        ch.setAttribute("aria-pressed", on ? "true" : "false");
      });
      apply(k);
    }
    function sync() {
      tag();
      var c = counts();
      Array.prototype.forEach.call(bar.querySelectorAll(".chip"), function (ch) {
        var k = ch.getAttribute("data-cat");
        var n = ch.querySelector(".chip-n");
        if (n) n.textContent = k === "all" ? c.all : (c[k] || 0);
        if (k !== "all") ch.hidden = !c[k];
      });
      var on = bar.querySelector(".chip.on");
      if (on && on.hidden) activate("all");
      else apply(on ? on.getAttribute("data-cat") : "all");
    }

    bar.addEventListener("click", function (e) {
      var b = e.target.closest(".chip");
      if (b && !b.hidden) activate(b.getAttribute("data-cat"));
    });
    sync();
    return { refresh: sync };
  }

  /* ---------- مشاركة ---------- */
  function initShare() {
    document.querySelectorAll("[data-share]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var url = btn.getAttribute("data-share-url") || location.href;
        var title = btn.getAttribute("data-share-title") || document.title;
        if (navigator.share) {
          navigator.share({ title: title, url: url }).catch(function () {});
          return;
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).then(function () { toast("اتنسخ اللينك — ابعته لأي حد"); })
            .catch(function () { window.prompt("انسخي اللينك:", url); });
          return;
        }
        window.prompt("انسخي اللينك:", url);
      });
    });
  }

  /* ---------- زر الطلب الثابت ---------- */
  function initOrderBar(waUrl) {
    if (waUrl) setWa(waUrl);
  }

  /* ---------- سلايدات تعليمية ---------- */
  function initCarousels() {
    document.querySelectorAll("[data-caro]").forEach(function (caro) {
      var track = caro.querySelector(".caro-track");
      if (!track) return;
      var step = function () { return track.clientWidth || 1; };
      var dir = function () {
        return getComputedStyle(track).direction === "rtl" ? -1 : 1;
      };
      var next = caro.querySelector("[data-caro-next]");
      var prev = caro.querySelector("[data-caro-prev]");
      if (next) next.addEventListener("click", function () { track.scrollBy({ left: dir() * step(), behavior: "smooth" }); });
      if (prev) prev.addEventListener("click", function () { track.scrollBy({ left: -dir() * step(), behavior: "smooth" }); });
      track.addEventListener("keydown", function (e) {
        if (e.key === "ArrowLeft") { track.scrollBy({ left: -dir() * step(), behavior: "smooth" }); }
        if (e.key === "ArrowRight") { track.scrollBy({ left: dir() * step(), behavior: "smooth" }); }
      });
    });
  }

  window.YB = {
    cleanText: cleanText,
    splitCaption: splitCaption,
    excerpt: excerpt,
    catOf: catOf,
    toast: toast,
    setWa: setWa,
    initChips: initChips,
    initShare: initShare,
    initOrderBar: initOrderBar,
    initCarousels: initCarousels
  };
})();
