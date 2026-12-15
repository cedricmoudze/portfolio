"""Fetch tech headlines from RSS/Atom feeds and write news.json for the portfolio.

Runs in GitHub Actions (see .github/workflows/news.yml). Standard library only.
A feed that fails is skipped; news.json is only rewritten when at least one item was found.
"""
import html
import json
import re
import sys
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime

FEEDS = {
    "Microsoft": [
        ("Azure Blog", "https://azure.microsoft.com/en-us/blog/feed/"),
        ("Microsoft Security", "https://www.microsoft.com/en-us/security/blog/feed/"),
    ],
    "Cybersecurity": [
        ("The Hacker News", "https://feeds.feedburner.com/TheHackersNews"),
        ("BleepingComputer", "https://www.bleepingcomputer.com/feed/"),
    ],
    "DevOps": [
        ("GitHub Blog", "https://github.blog/feed/"),
        ("Kubernetes", "https://kubernetes.io/feed.xml"),
        ("DevOps.com", "https://devops.com/feed/"),
    ],
    "Digital transformation": [
        ("CIO", "https://www.cio.com/feed/"),
        ("The Enterprisers Project", "https://enterprisersproject.com/rss.xml"),
    ],
    "AI": [
        ("Microsoft AI", "https://blogs.microsoft.com/ai/feed/"),
        ("MIT Technology Review", "https://www.technologyreview.com/topic/artificial-intelligence/feed"),
    ],
    "Education": [
        ("Microsoft Education", "https://educationblog.microsoft.com/en-us/feed"),
        ("EdSurge", "https://www.edsurge.com/articles_rss"),
    ],
}
PER_FEED = 4
PER_TOPIC = 6
UA = "Mozilla/5.0 (compatible; cedricmoudze-portfolio-news/1.0; +https://cedricmoudze.github.io/portfolio/)"
ATOM = "{http://www.w3.org/2005/Atom}"


def clean(text):
    text = re.sub(r"<[^>]+>", "", text or "")
    return re.sub(r"\s+", " ", html.unescape(text)).strip()[:180]


def to_iso(value):
    value = (value or "").strip()
    if not value:
        return ""
    try:
        dt = parsedate_to_datetime(value)
    except (TypeError, ValueError):
        try:
            dt = datetime.fromisoformat(value.replace("Z", "+00:00"))
        except ValueError:
            return ""
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc).isoformat()


def parse(data):
    """Return [(title, link, iso_date)] from RSS 2.0, RSS 1.0 or Atom bytes."""
    root = ET.fromstring(data)
    out = []
    for el in root.iter():
        tag = el.tag.split("}")[-1]
        if tag == "item":
            get = lambda n: next(("".join(c.itertext()) for c in el if c.tag.split("}")[-1] == n), "")
            out.append((clean(get("title")), get("link").strip(), to_iso(get("pubDate") or get("date"))))
        elif el.tag == ATOM + "entry":
            link = ""
            for l in el.findall(ATOM + "link"):
                if l.get("rel", "alternate") == "alternate":
                    link = l.get("href", "")
                    break
            date = el.findtext(ATOM + "published") or el.findtext(ATOM + "updated")
            t = el.find(ATOM + "title")
            out.append((clean("".join(t.itertext()) if t is not None else ""), link.strip(), to_iso(date)))
    return [o for o in out if o[0] and o[1].startswith("http")]


def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "application/rss+xml, application/atom+xml, application/xml, text/xml"})
    with urllib.request.urlopen(req, timeout=20) as r:
        return r.read()


def main():
    items = []
    for topic, feeds in FEEDS.items():
        found = []
        for source, url in feeds:
            try:
                rows = parse(fetch(url))[:PER_FEED]
            except Exception as e:  # one broken feed must not stop the others
                print(f"skip {source}: {e}", file=sys.stderr)
                continue
            found += [{"topic": topic, "source": source, "title": t, "link": l, "date": d} for t, l, d in rows]
        found.sort(key=lambda i: i["date"], reverse=True)
        items += found[:PER_TOPIC]
        print(f"{topic}: {len(found[:PER_TOPIC])} items")
    if not items:
        print("no items, keeping the previous news.json", file=sys.stderr)
        return 0
    items.sort(key=lambda i: i["date"], reverse=True)
    out = {"updated": datetime.now(timezone.utc).isoformat(timespec="seconds"), "items": items}
    with open("news.json", "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, indent=1)
    return 0


if __name__ == "__main__":
    sys.exit(main())
