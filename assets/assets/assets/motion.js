/* صنع بحب — حركة الصفحة: ظهور على السكرول، بارالاكس، شريط متحرك، وقسم الريلز */
(function () {
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- ظهور تدريجي على السكرول ---------- */
  var io = null;
  if ("IntersectionObserver" in window) {
    io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("in");
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  }

  function scan(root) {
    var els = (root || document).querySelectorAll(".reveal:not(.in)");
    for (var i = 0; i < els.length; i++) {
      if (reduce || !io) { els[i].classList.add("in"); continue; }
      var d = els[i].getAttribute("data-delay");
      if (d) els[i].style.transitionDelay = d + "ms";
      io.observe(els[i]);
    }
  }
  scan();

  /* كروت المنتجات والمعرض: ظهور متتابع */
  function decorate(sel) {
    var els = document.querySelectorAll(sel);
    for (var i = 0; i < els.length; i++) {
      if (els[i].classList.contains("reveal")) continue;
      els[i].classList.add("reveal");
      els[i].setAttribute("data-delay", String(Math.min(i, 7) * 55));
    }
    scan();
  }
  decorate("#grid .card");
  decorate(".g-grid .g-item");
  decorate(".item");

  /* كروت المنتجات بتتضاف بالجافاسكريبت — نراقبها */
  if ("MutationObserver" in window) {
    var grid = document.getElementById("grid");
    if (grid) new MutationObserver(function () { decorate("#grid .card"); }).observe(grid, { childList: true });
  }

  /* ---------- شريط تقدّم القراءة + تصغير الهيدر ---------- */
  var bar = document.createElement("div");
  bar.className = "scroll-bar";
  document.body.appendChild(bar);
  var header = document.querySelector(".header");
  var ticking = false;

  function onScroll() {
    var y = window.pageYOffset || document.documentElement.scrollTop;
    var h = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = "scaleX(" + (h > 0 ? Math.min(1, y / h) : 0) + ")";
    if (header) header.classList.toggle("is-stuck", y > 12);
    if (!reduce) {
      var hero = document.querySelector(".hero-art img");
      if (hero) {
        var shift = Math.min(60, y * 0.06);
        hero.style.transform = "translate3d(0," + shift + "px,0) scale(1.06)";
      }
      var words = document.querySelectorAll(".marquee span");
      for (var i = 0; i < words.length; i++) words[i].style.setProperty("--mx", (y * 0.02 * (i % 2 ? 1 : -1)) + "px");
    }
    ticking = false;
  }
  window.addEventListener("scroll", function () {
    if (!ticking) { ticking = true; window.requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  /* ---------- قسم الريلز: تشغيل من درايف عند الضغط ---------- */
  document.addEventListener("click", function (e) {
    var card = e.target.closest ? e.target.closest("[data-reel]") : null;
    if (!card || card.dataset.playing) return;
    var id = card.getAttribute("data-reel");
    if (!id) return;
    e.preventDefault();
    var frame = card.querySelector(".reel-frame");
    if (!frame) return;
    var ifr = document.createElement("iframe");
    ifr.src = "https://drive.google.com/file/d/" + id + "/preview";
    ifr.setAttribute("allow", "autoplay; encrypted-media; fullscreen");
    ifr.setAttribute("allowfullscreen", "");
    ifr.setAttribute("title", card.getAttribute("aria-label") || "ريل");
    ifr.loading = "lazy";
    frame.innerHTML = "";
    frame.appendChild(ifr);
    card.dataset.playing = "1";
    card.classList.add("is-playing");
  });

  /* ---------- كيبورد للريلز ---------- */
  document.querySelectorAll("[data-reel]").forEach(function (card) {
    card.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " " || e.key === "Spacebar") {
        e.preventDefault();
        card.click();
      }
    });
  });

  /* ---------- سحب أفقي للريلز بالأسهم ---------- */
  document.querySelectorAll("[data-reels-track]").forEach(function (track) {
    var wrap = track.closest(".reels-wrap");
    if (!wrap) return;
    wrap.querySelectorAll("[data-reel-nav]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var dir = btn.getAttribute("data-reel-nav") === "next" ? -1 : 1; /* RTL */
        var card = track.querySelector(".reel-card");
        var step = card ? card.getBoundingClientRect().width + 16 : 280;
        track.scrollBy({ left: dir * step, behavior: reduce ? "auto" : "smooth" });
      });
    });
  });
})();
