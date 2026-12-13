#!/usr/bin/env python3
"""يبني صفحات المنتجات الثابتة من products.json — يشتغل قبل كل نشر."""
import json
import os
import html

ROOT = os.path.dirname(os.path.abspath(__file__))
SITE = "https://yaramade.web.app/"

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
<link rel="stylesheet" href="../assets/style.css?v=6">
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
      <a href="../story.html">الحكاية</a>
      <a href="../index.html#order">إزاي تطلبي</a>
    </nav>
    <div class="header-cta">
      <a class="btn btn-sm btn-wa" id="waTop" href="https://wa.me/201029595563" target="_blank" rel="noopener">واتساب</a>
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
      <p class="pdp-desc">{desc}</p>

      <div class="pdp-note">
        <strong>السعر عند التواصل على واتساب.</strong>
        <div class="small muted">كل قطعة بتتعمل على مهلة، والسعر بيتحدد حسب المقاس والخيط اللي تختاريه.</div>
      </div>

      <div class="pdp-actions">
        <a class="btn" href="../checkout.html?id={id}">اطلبي المنتج</a>
        <a class="btn btn-wa" href="https://wa.me/201029595563" target="_blank" rel="noopener">اسألي على واتساب</a>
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
    <div><strong>صنع بحب</strong> — كروشيه دكتورة يارا</div>
    <div class="small"><a href="https://www.tiktok.com/@madewitheloveph" target="_blank" rel="noopener">تيك توك: <span dir="ltr">@madewitheloveph</span></a></div>
  </div>
</footer>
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
        cards.append(
            '<a class="card" href="p/%s.html">'
            '<div class="card-img"><img src="%s" alt="%s" loading="lazy"></div>'
            '<div class="card-body"><h3>%s</h3><p class="desc">%s</p>'
            '<span class="price-note">السعر عند التواصل على واتساب</span></div></a>'
            % (esc(p["id"]), esc(first), esc(p["name"]), esc(p["name"]), esc(p["desc"]))
        )

        page = HEAD.format(
            title="%s — صنع بحب — كروشيه دكتورة يارا" % esc(p["name"]),
            desc=esc(p["desc"])[:155],
            url=SITE + "p/%s.html" % esc(p["id"]),
            img=SITE + esc(first),
            name=esc(p["name"]),
            id=esc(p["id"]),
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
