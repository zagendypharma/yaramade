#!/usr/bin/env python3
"""يبني صفحات المنتجات الثابتة من products.json — يشتغل قبل كل نشر."""
import json
import os
import html
import re

ROOT = os.path.dirname(os.path.abspath(__file__))
SITE = "https://yaramade.web.app/"
WA = "https://wa.me/201029595563"
FB_GROUP = "https://www.facebook.com/groups/854862898308268/"
FB_PROFILE = "https://www.facebook.com/sn.bhb.651326/"
TIKTOK = "https://www.tiktok.com/@madewitheloveph_yfk"


def clean_text(t):
    """يشيل الهاشتاجات وسطور تعليمات النشر وعلامات التنصيص، ويسيب كلام يارا زي ما هو."""
    if not t:
        return ""
    s = str(t)
    s = re.sub(r"^.*هاشتاقات مقترحة.*$", " ", s, flags=re.I | re.M)
    s = re.sub(r"(^|\s)#[^\s#]+", " ", s)
    s = re.sub(r"^[\s\"'«»“”]+", "", s)
    s = re.sub(r"[\s\"'«»“”]+$", "", s)
    s = re.sub(r"[ \t]+", " ", s)
    s = re.sub(r"\n{3,}", "\n\n", s)
    s = re.sub(r"[ \t]+\n", "\n", s)
    return s.strip()


def split_caption(t):
    raw = str(t or "")
    tags = []
    for g in re.findall(r"#[^\s#]+", raw):
        if g not in tags:
            tags.append(g)
    return clean_text(raw), tags


def excerpt(t, n=110):
    s = re.sub(r"\s+", " ", clean_text(t))
    if len(s) <= n:
        return s
    cut = s[:n]
    sp = cut.rfind(" ")
    if sp > n * 0.6:
        cut = cut[:sp]
    return re.sub(r"[،,.;:!؟]+$", "", cut) + "…"


HEAD = """<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{title}</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="{url}">
<meta property="og:type" content="product">
<meta property="og:site_name" content="صنع بحب — كروشيه دكتورة يارا">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:image" content="{img}">
<meta property="og:url" content="{url}">
<meta property="og:locale" content="ar_EG">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{title}">
<meta name="twitter:description" content="{desc}">
<meta name="twitter:image" content="{img}">
<meta name="theme-color" content="#FBF7F0">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Aref+Ruqaa:wght@400;700&family=Tajawal:wght@400;500;700;800&family=Cairo:wght@400;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../assets/style.css?v=7">
<link rel="icon" href="../assets/img/logo.png">
</head>
<body>

<header class="header">
  <div class="wrap">
    <a class="brand" href="../index.html">
      <span class="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="8.2"/><path d="M4.6 8.5c5 2 10.5 3 14.8 1.2M3.9 13.2c5.2-1.6 10.8-.6 15 2.4M7.2 19.2C9 13.5 12.3 8.4 17 5.2"/></svg>
      </span>
      <span>
        <span class="brand-name">صنع بحب</span>
        <span class="brand-sub">كروشيه دكتورة يارا</span>
      </span>
    </a>
    <nav class="nav">
      <a href="../index.html#products">المنتجات</a>
      <a href="../gallery.html">المعرض</a>
      <a href="../story.html">الحكاية</a>
      <a href="../index.html#faq">أسئلة شائعة</a>
      <a href="../index.html#order">إزاي تطلبي</a>
    </nav>
    <div class="header-cta">
      <a class="hdr-social" href="{fb_group}" target="_blank" rel="noopener" aria-label="جروب فيسبوك">
        <svg viewBox="0 0 24 24" fill="currentColor"><path d="M13.5 21v-8h2.7l.4-3h-3.1V8.1c0-.9.3-1.5 1.6-1.5h1.6V3.9c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.5-4 4.1V10H7.5v3h2.8v8h3.2Z"/></svg>
      </a>
      <a class="hdr-social" href="{tiktok}" target="_blank" rel="noopener" aria-label="تيك توك">
        <svg viewBox="0 0 24 24" fill="currentColor"><path d="M16.6 3h-2.9v11.4a2.4 2.4 0 1 1-2-2.4V9.1a5.3 5.3 0 1 0 4.9 5.3V8.7a5.4 5.4 0 0 0 3.4 1.1V6.9a3.4 3.4 0 0 1-3.4-3.4V3Z"/></svg>
      </a>
      <a class="btn btn-sm btn-wa" id="waTop" data-wa-link href="{wa}" target="_blank" rel="noopener">واتساب</a>
    </div>
  </div>
</header>

<main class="wrap">
  <a class="back-link" href="../index.html#products">
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 6l6 6-6 6"/></svg>
    كل المنتجات
  </a>

  <div class="pdp">
    <div class="gallery">
      <div class="gallery-static">{imgs}</div>
    </div>

    <div class="pdp-info">
      <h1>{name}</h1>
      <p class="pdp-desc">{caption}</p>
      {tags}

      <div class="pdp-note">
        <strong>السعر عند التواصل على واتساب.</strong>
        <div class="small muted">كل قطعة بتتعمل على مهلة، والسعر بيتحدد حسب المقاس والخيط اللي تختاريه.</div>
      </div>

      <div class="pdp-actions">
        <a class="btn" href="../checkout.html?id={id}">اطلبي المنتج</a>
        <a class="btn btn-wa" href="{wa}" target="_blank" rel="noopener">اسألي على واتساب</a>
      </div>

      <div class="share-row">
        <span class="share-label">شيري القطعة:</span>
        <button class="share-btn" type="button" data-share data-share-url="{url}" data-share-title="{name} — صنع بحب">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8.6 13.4 15.4 17M15.4 7 8.6 10.6"/><circle cx="6" cy="12" r="2.4"/><circle cx="18" cy="6" r="2.4"/><circle cx="18" cy="18" r="2.4"/></svg>
          شيري
        </button>
        <a class="share-btn" href="https://www.facebook.com/sharer/sharer.php?u={enc_url}" target="_blank" rel="noopener">فيسبوك</a>
        <a class="share-btn" href="https://wa.me/?text={enc_url}" target="_blank" rel="noopener">واتساب</a>
      </div>

      <a class="story-link" href="../story.html">
        <span>حكاية صنع بحب — من أول خيط سنة ٢٠١٥</span>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 6l-6 6 6 6"/></svg>
      </a>
    </div>
  </div>
</main>

<footer class="footer">
  <div class="wrap">
    <div>
      <strong>صنع بحب</strong> — كروشيه دكتورة يارا
      <div class="small">السعر عند التواصل على واتساب (@doctor_jimmy1) · الدفع: فودافون كاش أو إنستاباي</div>
      <div class="footer-social">
        <a href="{fb_group}" target="_blank" rel="noopener">جروب فيسبوك</a>
        <a href="{fb_profile}" target="_blank" rel="noopener">بروفايل يارا</a>
        <a href="{tiktok}" target="_blank" rel="noopener">تيك توك</a>
      </div>
    </div>
    <div class="small footer-links">
      <a href="../index.html#products">المنتجات</a> · <a href="../gallery.html">المعرض</a> · <a href="../story.html">الحكاية</a> · <a href="../index.html#faq">أسئلة شائعة</a>
    </div>
  </div>
</footer>

<div class="order-bar">
  <a class="btn btn-wa" href="{wa}" target="_blank" rel="noopener">اطلبي على واتساب</a>
  <a class="btn btn-ghost" href="../index.html#products">شوفي المنتجات</a>
</div>

<div class="toast" id="toast"></div>
<script src="../assets/ux.js"></script>
<script>YB.initShare();</script>
</body>
</html>
"""


def esc(t):
    return html.escape(t or "", quote=True)


def main():
    products = json.load(open(os.path.join(ROOT, "products.json"), encoding="utf-8"))
    products.sort(key=lambda p: p.get("order", 0))

    cards = []
    os.makedirs(os.path.join(ROOT, "p"), exist_ok=True)

    for p in products:
        imgs = p.get("images") or []
        first = imgs[0] if imgs else "assets/img/p1.jpg"
        body, tags = split_caption(p.get("desc"))
        more = ""
        if len(re.sub(r"\s+", " ", body)) > 110:
            more = '<span class="more-link">اقري أكتر</span>'
        cards.append(
            '<a class="card" href="p/%s.html" data-cat="%s">'
            '<div class="card-img"><img src="%s" alt="%s" loading="lazy"></div>'
            '<div class="card-body"><h3>%s</h3><p class="desc">%s</p>%s'
            '<span class="price-note">السعر عند التواصل على واتساب</span><span class="card-cta">اطلبي القطعة</span></div></a>'
            % (esc(p["id"]), esc(p.get("cat") or "bags"), esc(first), esc(p["name"]),
               esc(p["name"]), esc(excerpt(p.get("desc"))), more)
        )

        page = HEAD.format(
            title="%s — صنع بحب — كروشيه دكتورة يارا" % esc(p["name"]),
            desc=esc(re.sub(r"\s+", " ", body))[:155],
            url=SITE + "p/%s.html" % esc(p["id"]),
            enc_url=esc(SITE + "p/%s.html" % p["id"]),
            img=SITE + esc(first),
            name=esc(p["name"]),
            id=esc(p["id"]),
            caption=esc(body),
            tags=('<div class="caption-tags">%s</div>' % esc(" ".join(tags))) if tags else "",
            wa=WA,
            fb_group=FB_GROUP,
            fb_profile=FB_PROFILE,
            tiktok=TIKTOK,
            imgs="".join('<img src="../%s" alt="%s">' % (esc(i), esc(p["name"])) for i in imgs),
        )
        open(os.path.join(ROOT, "p", p["id"] + ".html"), "w", encoding="utf-8").write(page)

    # homepage grid
    idx_path = os.path.join(ROOT, "index.html")
    s = open(idx_path, encoding="utf-8").read()
    start = s.index("<!--PRODUCTS_START-->")
    end = s.index("<!--PRODUCTS_END-->") + len("<!--PRODUCTS_END-->")
    block = "<!--PRODUCTS_START-->\n" + "\n".join(cards) + "\n      <!--PRODUCTS_END-->"
    s = s[:start] + block + s[end:]
    open(idx_path, "w", encoding="utf-8").write(s)

    # sitemap
    urls = [SITE, SITE + "gallery.html", SITE + "story.html"] + [SITE + "p/%s.html" % esc(p["id"]) for p in products]
    sm = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for u in urls:
        sm.append("  <url><loc>%s</loc></url>" % u)
    sm.append("</urlset>")
    open(os.path.join(ROOT, "sitemap.xml"), "w", encoding="utf-8").write("\n".join(sm) + "\n")

    print("built %d products" % len(products))


if __name__ == "__main__":
    main()
