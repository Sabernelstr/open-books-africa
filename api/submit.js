// Open Books Africa — maker submission / claim endpoint (Vercel serverless,
// Node, zero npm dependencies).
//
// Storage, in order:
//   1. BLOB_READ_WRITE_TOKEN set  -> store each submission as a private JSON
//      blob via the Vercel Blob REST API (submissions/<timestamp>-<rand>.json).
//   2. SUBMIT_WEBHOOK_URL set     -> POST the JSON payload to that webhook.
//   3. Neither set                -> 503 { ok:false, code:"storage_unavailable" }
//      The frontend then shows a prefilled-email + copy fallback. It never
//      fakes success and never silently drops a submission.
//
// Validation mirrors the app: claim types, proof link required for
// verify/update claims, contact must be an email or @handle, length caps,
// honeypot field ("website") silently accepted-and-discarded for bots.
// Contact and proof links are stored privately and never published.
//
// Rate limit: a generous in-memory cap (20 valid submissions per IP per
// hour, per warm instance) blunts scripted abuse without touching normal
// makers. The frontend treats 429 like storage_unavailable, so a maker who
// somehow hits it still gets the prefilled-email/copy fallback and nothing
// is lost. Replace with a Vercel firewall rule or shared store before
// enabling durable storage at scale.
"use strict";

const CAPS = {
  productName: 120, maker: 120, country: 80, category: 80,
  productUrl: 300, revenueFigure: 80, revenueType: 80,
  paymentProvider: 80, proofUrl: 300, contact: 160,
};
const REQUIRED = ["productName", "maker", "country", "category", "revenueFigure", "revenueType", "contact"];
const CLAIM_TYPES = ["verify", "update", "correct", "remove"];
const RATE_LIMIT = 20;
const RATE_WINDOW_MS = 60 * 60 * 1000;
const rateBuckets = new Map();
function rateLimited(req) {
  const fwd = String((req.headers && (req.headers["x-forwarded-for"] || req.headers["x-real-ip"])) || "");
  const ip = fwd.split(",")[0].trim() || "unknown";
  const now = Date.now();
  const hits = (rateBuckets.get(ip) || []).filter((t) => now - t < RATE_WINDOW_MS);
  if (hits.length >= RATE_LIMIT) { rateBuckets.set(ip, hits); return true; }
  hits.push(now);
  rateBuckets.set(ip, hits);
  if (rateBuckets.size > 5000) {
    for (const [key, times] of rateBuckets) {
      if (!times.some((t) => now - t < RATE_WINDOW_MS)) rateBuckets.delete(key);
    }
  }
  return false;
}

function clean(value, cap) {
  return typeof value === "string" ? value.trim().slice(0, cap) : "";
}
function isHttpUrl(value) {
  try {
    const u = new URL(value);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

function validate(body) {
  if (!body || typeof body !== "object") return { error: "Send a JSON submission." };
  const kind = body.kind === "claim" ? "claim" : body.kind === "submit" ? "submit" : "";
  if (!kind) return { error: "Choose whether this is a submission or a claim." };
  const claimType = kind === "claim" ? clean(body.claimType, 20) : "";
  if (kind === "claim" && !CLAIM_TYPES.includes(claimType)) {
    return { error: "Choose what kind of claim this is." };
  }
  const data = { kind, claimType };
  for (const [field, cap] of Object.entries(CAPS)) {
    const raw = typeof body[field] === "string" ? body[field].trim() : "";
    if (raw.length > cap) return { error: `${field} is too long (max ${cap} characters).` };
    data[field] = clean(body[field], cap);
  }
  for (const field of REQUIRED) {
    if (!data[field]) return { error: `Add the ${field}.` };
  }
  if (kind === "claim" && (claimType === "verify" || claimType === "update") && !data.proofUrl) {
    return { error: "Add a proof link — a public post or dashboard link showing the figure. Never send a password or API key." };
  }
  if (data.productUrl && !isHttpUrl(data.productUrl)) return { error: "Enter a full product link starting with https://" };
  if (data.proofUrl && !isHttpUrl(data.proofUrl)) return { error: "Enter a full proof link starting with https://" };
  const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.contact);
  const isHandle = /^@[A-Za-z0-9_.-]{2,}$/.test(data.contact);
  if (!isEmail && !isHandle) return { error: "Enter a valid email (you@example.com) or an @handle." };
  return { data };
}

async function storeInBlob(token, record) {
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const rand = require("node:crypto").randomUUID();
  const pathname = `submissions/${stamp}-${rand}.json`;
  const res = await fetch(
    `https://blob.vercel-storage.com/${pathname}?access=private`,
    {
      method: "PUT",
      headers: {
        authorization: `Bearer ${token}`,
        "content-type": "application/json",
        "x-api-version": "7",
      },
      body: JSON.stringify(record),
    },
  );
  if (!res.ok) throw new Error(`blob store failed: ${res.status}`);
  return pathname;
}

async function storeViaWebhook(url, record) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(record),
  });
  if (!res.ok) throw new Error(`webhook failed: ${res.status}`);
}

module.exports = async function handler(req, res) {
  res.setHeader("cache-control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("allow", "POST");
    return res.status(405).json({ ok: false, error: "Method not allowed. POST a submission." });
  }
  let body = req.body;
  if (typeof body === "string") {
    try { body = JSON.parse(body); } catch { body = null; }
  }
  // Honeypot: real makers never fill the hidden "website" field. Accept
  // and discard so bots learn nothing.
  if (body && typeof body.website === "string" && body.website.trim()) {
    return res.status(200).json({ ok: true, id: 0 });
  }
  const { data, error } = validate(body);
  if (error) return res.status(400).json({ ok: false, error });
  if (rateLimited(req)) {
    res.setHeader("retry-after", "3600");
    return res.status(429).json({ ok: false, code: "rate_limited", error: "Too many submissions from this connection. Please try again later." });
  }

  const record = {
    ...data,
    status: "pending",
    receivedAt: new Date().toISOString(),
    source: "open-books-africa.vercel.app",
  };

  const blobToken = process.env.BLOB_READ_WRITE_TOKEN;
  const webhook = process.env.SUBMIT_WEBHOOK_URL;
  try {
    if (blobToken) {
      const pathname = await storeInBlob(blobToken, record);
      return res.status(200).json({ ok: true, id: pathname });
    }
    if (webhook) {
      await storeViaWebhook(webhook, record);
      return res.status(200).json({ ok: true, id: record.receivedAt });
    }
  } catch (err) {
    console.error("submission storage failed", err);
    return res.status(503).json({ ok: false, code: "storage_unavailable" });
  }
  return res.status(503).json({ ok: false, code: "storage_unavailable" });
};
