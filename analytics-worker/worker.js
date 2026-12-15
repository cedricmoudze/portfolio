// Anonymous visit counter for cedricmoudze.github.io/portfolio
// Runs as a Cloudflare Worker. It receives a small beacon from the site, adds
// coarse location and network data that Cloudflare already attaches to the
// request (country, region, city, time zone, network/company name), and appends
// one CSV line to a monthly file in a PRIVATE GitHub repository.
// No IP address, cookie or identifier is stored.
//
// Secrets / variables (set in Cloudflare, never in this file):
//   GITHUB_TOKEN   fine-grained token, "Contents: Read and write" on the log repo only
//   LOG_REPO       e.g. cedricmoudze/portfolio-visits   (private repository)
//   ALLOWED_ORIGIN https://cedricmoudze.github.io
//   GEO_COUNTRIES, GEO_LOCATION, GEO_PHONE, GEO_ROLES  see geo() below

const HEADER = "utc_time,local_time,country,region,city,timezone,asn,network_or_company,device,os,browser,screen_width,language,referrer,page";

export default {
  async fetch(req, env, ctx) {
    const allowed = env.ALLOWED_ORIGIN || "https://cedricmoudze.github.io";
    const cors = {
      "Access-Control-Allow-Origin": allowed,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (req.method === "GET" && new URL(req.url).pathname === "/geo") return geo(req, env, cors);
    if (req.method !== "POST") return new Response("ok", { headers: cors });
    if ((req.headers.get("Origin") || "") !== allowed) return new Response(null, { status: 403 });

    const ua = req.headers.get("User-Agent") || "";
    if (/bot|crawl|spider|slurp|headless|lighthouse|preview|monitor|curl|python|wget/i.test(ua)) {
      return new Response(null, { status: 204, headers: cors });
    }

    let b = {};
    try { b = JSON.parse((await req.text()).slice(0, 2000)); } catch (e) {}

    const cf = req.cf || {};
    const now = new Date();
    let local = "";
    try {
      local = now.toLocaleString("sv-SE", { timeZone: cf.timezone || "UTC" });
    } catch (e) {}

    const row = [
      now.toISOString(), local, cf.country, cf.region, cf.city, cf.timezone,
      cf.asn, cf.asOrganization, device(ua, b.d), os(ua), browser(ua),
      num(b.w), str(b.l, 20), str(b.r, 80), str(b.p, 80),
    ].map(csv).join(",");

    ctx.waitUntil(append(env, `visits/${now.toISOString().slice(0, 7)}.csv`, row));
    return new Response(null, { status: 204, headers: cors });
  },
};

// Region-specific contact details. The text lives in Worker variables, not in the public site:
//   GEO_COUNTRIES  comma-separated ISO codes that see it, e.g. "CA,US,LU"
//   GEO_LOCATION, GEO_PHONE, GEO_ROLES  the strings to show
function geo(req, env, cors) {
  const country = (req.cf && req.cf.country) || "";
  const list = (env.GEO_COUNTRIES || "").split(",").map((s) => s.trim().toUpperCase()).filter(Boolean);
  const body = list.includes(country)
    ? { show: true, location: env.GEO_LOCATION || "", phone: env.GEO_PHONE || "", roles: env.GEO_ROLES || "" }
    : { show: false };
  return new Response(JSON.stringify(body), {
    headers: { ...cors, "Content-Type": "application/json", "Cache-Control": "private, no-store", Vary: "Origin" },
  });
}

function str(v, n) { return typeof v === "string" ? v.slice(0, n) : ""; }
function num(v) { return Number.isFinite(v) ? Math.round(v) : ""; }
function csv(v) {
  const s = v === undefined || v === null ? "" : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}
function device(ua, hint) {
  if (/iPad|Tablet/i.test(ua) || (/Android/i.test(ua) && !/Mobi/i.test(ua))) return "tablet";
  if (/Mobi|iPhone|Android/i.test(ua)) return "phone";
  return hint === "tablet" ? "tablet" : "desktop";
}
function os(ua) {
  return /Windows/i.test(ua) ? "Windows" : /Android/i.test(ua) ? "Android" : /iPhone|iPad|iOS/i.test(ua) ? "iOS"
    : /Mac OS X/i.test(ua) ? "macOS" : /CrOS/i.test(ua) ? "ChromeOS" : /Linux/i.test(ua) ? "Linux" : "Other";
}
function browser(ua) {
  return /Edg\//.test(ua) ? "Edge" : /OPR\//.test(ua) ? "Opera" : /SamsungBrowser/.test(ua) ? "Samsung"
    : /Firefox\//.test(ua) ? "Firefox" : /Chrome\//.test(ua) ? "Chrome" : /Safari\//.test(ua) ? "Safari" : "Other";
}

const b64e = (s) => btoa(String.fromCharCode(...new TextEncoder().encode(s)));
const b64d = (s) => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\n/g, "")), (c) => c.charCodeAt(0)));

async function append(env, path, row) {
  const url = `https://api.github.com/repos/${env.LOG_REPO}/contents/${path}`;
  const headers = {
    Authorization: `Bearer ${env.GITHUB_TOKEN}`,
    Accept: "application/vnd.github+json",
    "User-Agent": "portfolio-visits-worker",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  for (let attempt = 0; attempt < 4; attempt++) {
    const cur = await fetch(url, { headers });
    let sha, text = HEADER + "\n";
    if (cur.ok) {
      const j = await cur.json();
      sha = j.sha;
      text = b64d(j.content);
      if (!text.endsWith("\n")) text += "\n";
    } else if (cur.status !== 404) {
      return;
    }
    const put = await fetch(url, {
      method: "PUT",
      headers: { ...headers, "Content-Type": "application/json" },
      body: JSON.stringify({ message: "visit", content: b64e(text + row + "\n"), sha }),
    });
    if (put.ok) return;
    if (put.status !== 409 && put.status !== 422) return;
    await new Promise((r) => setTimeout(r, 300 * (attempt + 1)));
  }
}
