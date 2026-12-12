#!/usr/bin/env python3
"""Deploy /downloads/yara-crochet to Firebase Hosting via REST API.

Usage: python3 deploy.py <ACCESS_TOKEN> [siteId]
Reads the token from argv[1] (never printed).
"""
import hashlib
import json
import os
import sys
import urllib.error
import urllib.parse
import urllib.request

PROJECT = "yaramade"
SITE = "yaramade"
ROOT = "/downloads/yara-crochet"
API = "https://firebasehosting.googleapis.com/v1beta1"
UPLOAD = "https://upload-firebasehosting.googleapis.com"

TOKEN = sys.argv[1]
if len(sys.argv) > 2:
    SITE = sys.argv[2]

SKIP_EXT = {".py", ".md", ".sh"}
SKIP_DIRS = {".git", "node_modules"}


def call(url, method="GET", body=None, raw=None, ctype="application/json"):
    data = raw if raw is not None else (json.dumps(body).encode() if body is not None else None)
    req = urllib.request.Request(url, data=data, method=method)
    req.add_header("Authorization", "Bearer " + TOKEN)
    req.add_header("x-goog-user-project", PROJECT)
    req.add_header("Content-Type", ctype)
    try:
        with urllib.request.urlopen(req, timeout=120) as r:
            payload = r.read()
            return r.status, (json.loads(payload) if payload else {})
    except urllib.error.HTTPError as e:
        detail = e.read().decode("utf-8", "replace")[:800]
        raise SystemExit("HTTP %s on %s %s\n%s" % (e.code, method, url, detail))


def ensure_site():
    status, _ = call(API + "/projects/%s/sites" % PROJECT)
    try:
        _, info = call(API + "/projects/%s/sites/%s" % (PROJECT, SITE))
        return info
    except SystemExit:
        pass
    print("creating hosting site", SITE)
    _, info = call(API + "/projects/%s/sites?siteId=%s" % (PROJECT, SITE), "POST", {})
    return info


def collect():
    files = {}
    for dirpath, dirnames, filenames in os.walk(ROOT):
        dirnames[:] = [d for d in dirnames if d not in SKIP_DIRS]
        for name in filenames:
            path = os.path.join(dirpath, name)
            rel = "/" + os.path.relpath(path, ROOT).replace(os.sep, "/")
            if os.path.splitext(name)[1].lower() in SKIP_EXT:
                continue
            with open(path, "rb") as fh:
                files[rel] = fh.read()
    return files


def main():
    import shutil
    shutil.copy(os.path.join(ROOT, "assets/config.firebase.js"), os.path.join(ROOT, "assets/config.js"))
    print("config.js wired to yaramade")
    site = ensure_site()
    print("site:", site.get("name", SITE))
    files = collect()
    print("files:", len(files))

    hashes = {rel: hashlib.sha256(data).hexdigest() for rel, data in files.items()}
    config = {
        "cleanUrls": True,
        "trailingSlashBehavior": "ADD",
        "headers": [
            {"glob": "**/*.@(jpg|jpeg|png|svg|webp|woff2)", "headers": [{"key": "Cache-Control", "value": "max-age=604800"}]},
        ],
        "redirects": [
            {"source": "/admin", "destination": "/admin.html", "type": 301},
        ],
    }
    _, version = call(API + "/projects/%s/sites/%s/versions" % (PROJECT, SITE), "POST", {"config": config})
    vname = version["name"]
    print("version:", vname)

    _, pop = call(vname + ":populateFiles", "POST", {"files": hashes})
    upload_url = pop["uploadUrl"]
    required = set(pop.get("uploadRequiredHashes", []))
    print("to upload:", len(required))

    by_hash = {h: rel for rel, h in hashes.items()}
    for h in required:
        rel = by_hash[h]
        call("%s/%s" % (upload_url, h), "POST", raw=files[rel], ctype="application/octet-stream")
    print("uploaded")

    call(vname + "?updateMask=status", "PATCH", {"status": "FINALIZED"})
    _, rel = call(API + "/projects/%s/sites/%s/releases?versionName=%s"
                  % (PROJECT, SITE, urllib.parse.quote(vname, safe="")),
                  "POST", {"message": "publish"})
    print("released:", rel.get("name"))
    print("LIVE: https://%s.web.app" % SITE)


if __name__ == "__main__":
    main()
