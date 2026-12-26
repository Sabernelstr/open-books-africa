// Open Books Africa — maker badge image endpoint (Vercel serverless, zero
// npm dependencies). Serves /badges/<slug>-<light|dark>-<standard|compact>.svg
// via the rewrite in vercel.json, so Markdown embeds
//   [![alt](https://open-books-africa.vercel.app/badges/senja-light-standard.svg)](...)
// render on READMEs and maker sites. Provisional listings never carry a
// rank. Badge data is embedded in badge-data.json (regenerate when the
// catalogue or figures change — see README-DEPLOY.md).
"use strict";

const BADGES = require("./badge-data.json");

const escapeXml = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const truncateText = (s, max) => (s.length > max ? `${s.slice(0, max - 1).trimEnd()}…` : s);
const shortType = (p) => p.revenueType.split("(")[0].trim() || p.revenueType;

function badgeFigure(p) {
  const type = shortType(p);
  if (p.revenueFigure.length > 20 || p.revenueFigure.toLowerCase().includes(type.toLowerCase())) {
    return p.revenueFigure;
  }
  return `${p.revenueFigure} ${type}`;
}
function badgeHeadline(p) {
  if (p.status === "provisional") return "Listed on Open Books Africa";
  return p.rank != null ? `№ ${p.rank} on Open Books Africa` : "Listed on Open Books Africa";
}
function badgeAlt(p) {
  const trust = p.status === "provisional" ? "Provisional, not ranked" : p.trustLabel;
  return `${p.name} — ${badgeHeadline(p)}, ${badgeFigure(p)} (${trust}, stated ${p.dateStated})`;
}

function badgeSvg(p, theme, size) {
  const c = theme === "light"
    ? { bg: "#ffffff", border: "#e6dac6", rule: "#d3c2a4", ink: "#2a1b0e", dim: "#71604a", accent: "#1e4fd8", accentInk: "#1a44bd" }
    : { bg: "#2e2115", border: "#4a3823", rule: "#5a4630", ink: "#f1e6d2", dim: "#c9b696", accent: "#3d70d6", accentInk: "#a9c3f2" };
  const headline = escapeXml(badgeHeadline(p));
  const rawFigure = badgeFigure(p);
  const longFigure = rawFigure.length > 14;
  const provisional = p.status === "provisional";
  const figure = escapeXml(truncateText(rawFigure,
    size === "standard" ? (longFigure ? (provisional ? 17 : 19) : 30) : (longFigure ? 20 : 26)));
  const trustLine = provisional
    ? (longFigure ? "Provisional" : "Provisional · unranked")
    : longFigure ? p.trustLabel : `${p.trustLabel} · stated ${p.dateStated}`;
  const mark = (x, y, scale) =>
    `<g transform="translate(${x} ${y}) scale(${scale})">`
    + `<path d="M24 12.5C20.2 9.4 14.8 8.2 6.5 9.8v27.4c8.3-1.6 13.7-.4 17.5 2.6 3.8-3 9.2-4.2 17.5-2.6V9.8c-8.3-1.6-13.7-.4-17.5 2.7Z" fill="none" stroke="${c.ink}" stroke-width="3" stroke-linejoin="round"/>`
    + `<path d="M24 12.5v27.3" fill="none" stroke="${c.ink}" stroke-width="2.4" stroke-linecap="round"/>`
    + `<path d="M11 30l5.5-5 4.5 2.5 8-8.5" fill="none" stroke="${c.accent}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`
    + `<circle cx="32.6" cy="15.4" r="2.5" fill="${c.accent}"/></g>`;
  const title = `<title>${escapeXml(badgeAlt(p))}</title>`;
  if (size === "compact") {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="280" height="48" viewBox="0 0 280 48" role="img">${title}`
      + `<rect x="0.75" y="0.75" width="278.5" height="46.5" rx="23.25" fill="${c.bg}" stroke="${c.border}" stroke-width="1.5"/>`
      + mark(9, 8, 0.667)
      + `<text x="52" y="21" font-family="Georgia,'Times New Roman',serif" font-size="14.5" font-weight="600" fill="${c.ink}">${headline}</text>`
      + `<text x="52" y="37" font-family="-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif" font-size="11.5"><tspan font-weight="700" fill="${c.accentInk}">${figure}</tspan><tspan fill="${c.dim}"> · ${escapeXml(p.status === "provisional" ? "Provisional" : p.trustLabel)}</tspan></text>`
      + `</svg>`;
  }
  const nameKicker = escapeXml(truncateText(p.name.toUpperCase(), 30));
  return `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="96" viewBox="0 0 320 96" role="img">${title}`
    + `<rect x="0.75" y="0.75" width="318.5" height="94.5" rx="10" fill="${c.bg}" stroke="${c.border}" stroke-width="1.5"/>`
    + `<line x1="78" y1="14" x2="78" y2="82" stroke="${c.border}" stroke-width="1"/>`
    + mark(15, 24, 1)
    + `<text x="92" y="28" font-family="-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif" font-size="10.5" font-weight="700" letter-spacing="1.6" fill="${c.dim}">${nameKicker}</text>`
    + `<text x="92" y="52" font-family="Georgia,'Times New Roman',serif" font-size="${p.status === "provisional" || p.rank == null ? 16.5 : 19}" font-weight="600" fill="${c.ink}">${headline}</text>`
    + `<text x="92" y="73" font-family="-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif" font-size="12.5"><tspan font-weight="700" font-size="${longFigure ? 13 : 14.5}" fill="${c.accentInk}">${figure}</tspan><tspan fill="${c.dim}"> · ${escapeXml(trustLine)}</tspan></text>`
    + `<line x1="92" y1="83" x2="306" y2="83" stroke="${c.rule}" stroke-width="1"/>`
    + `<line x1="92" y1="86.5" x2="306" y2="86.5" stroke="${c.rule}" stroke-width="1"/>`
    + `</svg>`;
}

module.exports = function handler(req, res) {
  const file = String((req.query && req.query.file) || "");
  const match = file.match(/^([a-z0-9-]+)-(light|dark)-(standard|compact)\.svg$/);
  const product = match ? BADGES[match[1]] : undefined;
  if (!match || !product) {
    res.setHeader("cache-control", "no-store");
    return res.status(404).send("Badge not found");
  }
  res.setHeader("content-type", "image/svg+xml; charset=utf-8");
  res.setHeader("content-security-policy", "default-src 'none'; sandbox");
  res.setHeader("x-content-type-options", "nosniff");
  res.setHeader("cache-control", "public, max-age=3600, s-maxage=86400");
  return res.status(200).send(badgeSvg(product, match[2], match[3]));
};
