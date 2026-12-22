# Verify the three versions agree: local tree, GitHub main, Cloudflare production.
# Run from the project root:  python verify-three-versions.py
import subprocess, re, hashlib, time, urllib.request, ssl, json, os, sys
from concurrent.futures import ThreadPoolExecutor

ROOT = r"C:/Users/Administrator/Desktop/Hermes-Shared/forelephant.com"
DIST = os.path.join(ROOT, "site", "dist")
TOK = open(r"C:/Users/Administrator/AppData/Local/hermes/cache/scratch/gh_forelephant.txt").read().strip()
REPO = "ahmedhbreamp-prog/forelephant-com"
UA = {"User-Agent": "Mozilla/5.0 (compatible; HermesVerify/1.0)"}


def git(*a):
    return subprocess.run(["git", *a], cwd=ROOT, capture_output=True, text=True).stdout.strip()


def api(path):
    req = urllib.request.Request("https://api.github.com/" + path,
                                 headers={**UA, "Authorization": "Bearer " + TOK})
    return json.loads(urllib.request.urlopen(req, timeout=60).read())


def norm(b: bytes) -> bytes:
    """Strip the Cloudflare-injected challenge script, which is added at the edge
    and is never part of the source or the local build."""
    s = b.decode("utf-8", "replace")
    s = re.sub(r"<script>\(function\(\)\{function c\(\).*?</script>", "", s, flags=re.S)
    s = re.sub(r"\s+", " ", s).strip()
    return s.encode("utf-8")


def fetch_live(url):
    """curl, not urllib: urllib trips on some TLS/proxy paths on this host."""
    out = subprocess.run(["curl", "-s", "--max-time", "45", "-L",
                          url + "?cb=%d" % int(time.time() * 1000)],
                         capture_output=True)
    return out.stdout if out.stdout else b"ERR:empty"


print("=" * 60)
print("VERSION 1 — LOCAL WORKING TREE vs GITHUB")
print("=" * 60)
head, main = git("rev-parse", "HEAD"), git("rev-parse", "origin/main")
print("HEAD       :", head)
print("origin/main:", main)
print("identical  :", head == main)
dirty = git("status", "--porcelain")
print("dirty files :", dirty.splitlines()[:5] or "none")
print("dist tracked:", git("ls-files", "site/dist").count("\n") + 1, "files (0 = ignored on purpose)")

print()
print("=" * 60)
print("VERSION 2 — GITHUB main SOURCE  (tree listing)")
print("=" * 60)
tree = api(f"repos/{REPO}/git/trees/main?recursive=1")
paths = [t["path"] for t in tree["tree"]]
print("main tree size:", len(paths), "entries")
print("has site/src   :", any(p.startswith("site/src/") for p in paths))
print("has site/dist  :", any(p.startswith("site/dist/") for p in paths))

print()
print("=" * 60)
print("VERSION 3 — SOURCE -> BUILD -> LIVE (page hashes)")
print("=" * 60)
sitemap = open(os.path.join(DIST, "sitemap-0.xml"), encoding="utf-8").read()
locs = re.findall(r"<loc>([^<]+)</loc>", sitemap)


def check(u):
    from urllib.parse import unquote
    rel = unquote(u.replace("https://www.forelephant.com/", ""))
    parts = [p for p in rel.split("/") if p]
    local_path = os.path.join(DIST, *parts) if parts else os.path.join(DIST, "index.html")
    if not parts:
        pass
    elif os.path.isdir(local_path) or not local_path.endswith(".html"):
        if os.path.exists(local_path + ".html"):
            local_path += ".html"
        elif os.path.exists(os.path.join(local_path, "index.html")):
            local_path = os.path.join(local_path, "index.html")
    if not os.path.exists(local_path):
        return ("NO-LOCAL", u)
    local = open(local_path, "rb").read()
    live = fetch_live(u)
    if live.startswith(b"ERR:"):
        return ("FETCH-ERR", u)
    return ("SAME" if norm(local) == norm(live) else "DIFF", u)


with ThreadPoolExecutor(max_workers=8) as ex:
    res = list(ex.map(check, locs))

from collections import Counter
print(Counter(r[0] for r in res))
for st, u in res:
    if st != "SAME":
        print("  ", st, u)
print()
print("VERDICT:", "ALL THREE AGREE" if all(r[0] == "SAME" for r in res) and head == main else "DRIFT — see above")
