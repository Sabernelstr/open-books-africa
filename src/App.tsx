import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft, ArrowRight, ArrowUp, ArrowUpRight, Award, BadgeCheck, Check, ChevronRight,
  Copy, Download, Globe2, Landmark, Link2, Medal, Moon, Search, Share2, ShieldCheck, Sparkles, Sun, X,
} from "lucide-react";
import { api, type ApiResponse } from "./api";

// Static deploy shims (public Vercel build): no Muse shell safe-area
// scrim, and form input limits mirror the submit schema directly.
const SafeAreaTopScrim = (_props: { backgroundColor?: string }) => null;
const FIELDS = {
  submitListing: {
    productName: { maxLength: 120, required: true },
    maker: { maxLength: 120, required: true },
    country: { maxLength: 80, required: true },
    category: { maxLength: 80, required: true },
    productUrl: { maxLength: 300 },
    revenueFigure: { maxLength: 80, required: true },
    revenueType: { maxLength: 80, required: true },
    paymentProvider: { maxLength: 80 },
    proofUrl: { maxLength: 300 },
    contact: { maxLength: 160, required: true },
  },
};

// Real product logos, fetched from each product's own site (favicon /
// apple-touch-icon / manifest), its app-store listing, or — for defunct
// sites — the Wayback Machine, and stored as owned assets. Only Mido Deep
// Search, Khoyn and Fastdok have no usable logo anywhere (no asset, domain
// repurposed, illegible 32px text favicon); they fall back to a monogram.
import logoSenja from "./assets/logos/senja.png";
import logoSubmitHub from "./assets/logos/submithub.png";
import logoFerndesk from "./assets/logos/ferndesk.png";
import logoClaudeFast from "./assets/logos/claude-fast.png";
import logoWindframe from "./assets/logos/windframe.png";
import logoConvertAudio from "./assets/logos/convertaudiototext.png";
import logoBearBlog from "./assets/logos/bear-blog.png";
import logoCheckId from "./assets/logos/check-id.png";
import logoLinkGenius from "./assets/logos/linkgenius-ai.png";
import logoPhLifestyle from "./assets/logos/ph-lifestyle.png";
import logoFormgrid from "./assets/logos/formgrid.png";
import logoGetWaitly from "./assets/logos/getwaitly.png";
import logoDocMetrics from "./assets/logos/docmetrics.png";
import logoCodeHub from "./assets/logos/codehub-academy.png";
import logoModulaw from "./assets/logos/modulaw-ai.png";
import logoOstivities from "./assets/logos/ostivities.png";
import logoSalaryIndex from "./assets/logos/salary-index.png";
import logoOneMillionSquares from "./assets/logos/one-million-squares.png";
import logoPuzzofMe from "./assets/logos/puzzofme.png";
import logoSabilytics from "./assets/logos/sabilytics.png";
import logoBuyMeAMalt from "./assets/logos/buy-me-a-malt.png";
import logoSocialWizard from "./assets/logos/social-wizard.png";
import logoCleanEats from "./assets/logos/cleaneats.png";
import logoRapidSave from "./assets/logos/rapidsave.png";
import logoVidmoat from "./assets/logos/vidmoat.png";
import logoBizTrack from "./assets/logos/biztrack-os.png";
import logoInstatus from "./assets/logos/instatus.png";
import logoStyleShare from "./assets/logos/styleshare.png";
import logoWhatlaunchedtoday from "./assets/logos/whatlaunchedtoday.png";
import logoWawp from "./assets/logos/wawp.png";
import logoInterviewOra from "./assets/logos/interviewora.png";
import logoBolderFit from "./assets/logos/bolder-fit.png";
import logoToolInTheCockpit from "./assets/logos/tool-in-the-cockpit.png";
import logoRutbot from "./assets/logos/rutbot.png";
import logoBoursaCasablanca from "./assets/logos/boursa-casablanca.png";
import logoMarble from "./assets/logos/marble.png";
import logoStoicky from "./assets/logos/stoicky.png";
import logoFitMyCV from "./assets/logos/fitmycv.png";
import logoAfflemi from "./assets/logos/afflemi.png";
import logoSkilly from "./assets/logos/skilly.png";
import logoIsItSafeAllergyMonitor from "./assets/logos/is-it-safe-allergy-monitor.png";
import logoKajr from "./assets/logos/kajr.png";
import logoBlurIt from "./assets/logos/blur-it.png";
import logoMultimodelChat from "./assets/logos/multimodelchat.png";
import logoSupasyncFramerPlugin from "./assets/logos/supasync-framer-plugin.png";
import logoWinfastUpworkCopilot from "./assets/logos/winfast-upwork-copilot.png";
import logoAdamlead from "./assets/logos/adamlead.png";
import logoUncleBigBayProductDistributionService from "./assets/logos/uncle-bigbay-product-distribution-service.png";
import logoClaimMyDay from "./assets/logos/claimmyday.png";
import logoAdsRoster from "./assets/logos/adsroster.png";
import logo9jaStates from "./assets/logos/9jastates.png";
import logoNuelink from "./assets/logos/nuelink.png";
import logoFooPlugins from "./assets/logos/fooplugins.png";
import logoFitItOn from "./assets/logos/fit-it-on.png";
import logoHired from "./assets/logos/hired.png";
import logoSendRad from "./assets/logos/sendrad.png";
import logoFeret from "./assets/logos/feret.png";
import logoSwinmo from "./assets/logos/swinmo.png";
import logoWhatspodcastingTheBuildersNotes from "./assets/logos/whatspodcasting-the-builders-notes.png";
import logoWeBuilda from "./assets/logos/webuilda.png";
import logoSaasNiche from "./assets/logos/saasniche.png";
import logoMiskMap from "./assets/logos/miskmap.png";
import logoScribeMe from "./assets/logos/scribeme.png";
import logoAuViScan from "./assets/logos/auviscan.svg";
import logoBhyte from "./assets/logos/bhyte-software.png";
import logoVantaUI from "./assets/logos/vantaui.png";
import logoTerramapr from "./assets/logos/terramapr.png";
import logoRefine from "./assets/logos/refine.svg";
import logoLinkGenie from "./assets/logos/linkgenie.svg";
import logoNatisReady from "./assets/logos/natisready.png";
import logoSmartTrolley from "./assets/logos/smart-trolley.png";
import logoClearCut from "./assets/logos/clearcut.png";
import logoLiveCrew from "./assets/logos/livecrew-ai.png";
import logoPostel from "./assets/logos/postel.png";
import logoMailwarm from "./assets/logos/mailwarm.png";
import logoShiftNex from "./assets/logos/shiftnex.png";
import logoOnePageLove from "./assets/logos/one-page-love.svg";
import logoStudioIX from "./assets/logos/studio-ix.png";
import logoHanziCraft from "./assets/logos/hanzicraft.png";
import logoLohce from "./assets/logos/lohce.png";
import logoNgxPulse from "./assets/logos/ngxpulse.png";
import logoStudyGuideMaker from "./assets/logos/study-guide-maker.png";
import logoWetoDrive from "./assets/logos/wetodrive.svg";
import logoWhisper from "./assets/logos/whisper.png";
import logoSaylo from "./assets/logos/saylo-ai.png";
import logoSwiftBooked from "./assets/logos/swiftbooked.png";
import logoDesktopDungeons from "./assets/logos/desktop-dungeons.png";
// Branded default share image (1200x630) for pages without a usable logo.
import ogDefault from "./assets/og-default.png";

const LOGOS: Record<string, string> = {
  "Senja": logoSenja, "SubmitHub": logoSubmitHub, "Ferndesk": logoFerndesk,
  "Claude Fast": logoClaudeFast, "Windframe": logoWindframe,
  "ConvertAudioToText": logoConvertAudio, "Bear Blog": logoBearBlog,
  "Check ID": logoCheckId, "WeBuilda": logoWeBuilda, "SaasNiche": logoSaasNiche, "MiskMap": logoMiskMap, "ScribeMe": logoScribeMe,
  "Social Wizard": logoSocialWizard, "CleanEats": logoCleanEats,
  "RapidSave": logoRapidSave, "Vidmoat": logoVidmoat, "BizTrack-OS": logoBizTrack,
  "LinkGenius AI": logoLinkGenius, "PH Lifestyle": logoPhLifestyle,
  "Formgrid": logoFormgrid, "GetWaitly": logoGetWaitly,
  "DocMetrics": logoDocMetrics, "CodeHub Academy": logoCodeHub,
  "Modulaw AI": logoModulaw, "Ostivities": logoOstivities,
  "Salary Index": logoSalaryIndex, "One Million Squares": logoOneMillionSquares,
  "PuzzofMe": logoPuzzofMe, "Sabilytics": logoSabilytics,
  "Buy Me a Malt": logoBuyMeAMalt,
  "Instatus": logoInstatus, "StyleShare": logoStyleShare, "Whatlaunchedtoday": logoWhatlaunchedtoday, "Wawp": logoWawp, "InterviewOra": logoInterviewOra, "bolder.fit": logoBolderFit, "Tool in the Cockpit": logoToolInTheCockpit, "Rutbot": logoRutbot, "Boursa Casablanca": logoBoursaCasablanca, "Marble": logoMarble, "Stoicky": logoStoicky, "FitMyCV": logoFitMyCV, "Afflemi": logoAfflemi, "Skilly": logoSkilly, "is it safe: Allergy Monitor": logoIsItSafeAllergyMonitor, "Kajr": logoKajr, "Blur It": logoBlurIt, "MultimodelChat": logoMultimodelChat, "Supasync Framer-plugin": logoSupasyncFramerPlugin, "Winfast - Upwork Copilot": logoWinfastUpworkCopilot, "Adamlead": logoAdamlead, "Uncle BigBay Product Distribution Service": logoUncleBigBayProductDistributionService, "ClaimMyDay": logoClaimMyDay, "AdsRoster": logoAdsRoster, "9jaStates": logo9jaStates, "Nuelink": logoNuelink, "FooPlugins": logoFooPlugins, "Fit It On": logoFitItOn, "Hired": logoHired, "SendRad": logoSendRad, "Feret": logoFeret, "Swinmo": logoSwinmo, "Whatspodcasting \u2014 The Builders Notes": logoWhatspodcastingTheBuildersNotes,
  "AuViScan": logoAuViScan, "Bhyte Software": logoBhyte, "VantaUI": logoVantaUI,
  "Terramapr": logoTerramapr, "Refine": logoRefine, "LinkGenie": logoLinkGenie,
  "NatisReady": logoNatisReady, "Smart Trolley": logoSmartTrolley, "ClearCut": logoClearCut,
  "LiveCrew AI": logoLiveCrew, "Postel": logoPostel, "Mailwarm": logoMailwarm,
  "ShiftNex": logoShiftNex, "One Page Love": logoOnePageLove, "Studio IX": logoStudioIX,
  "HanziCraft": logoHanziCraft, "LOHCE": logoLohce, "NGXPulse": logoNgxPulse,
  "Study Guide Maker (StudyLiz)": logoStudyGuideMaker, "WetoDrive": logoWetoDrive,
  "Whisper (RetainDB)": logoWhisper, "Saylo AI": logoSaylo, "SwiftBooked": logoSwiftBooked,
  "Desktop Dungeons": logoDesktopDungeons,
};

type Product = ApiResponse<typeof api, "listDirectory">["products"][number];

const BANDS = [
  { id: "10k", label: "$10K+ Club", min: 10000, blurb: "Five figures a month, in public." },
  { id: "1k", label: "$1K MRR Club", min: 1000, blurb: "Past the first real milestone." },
  { id: "100", label: "First $100", min: 100, blurb: "Proof it can sell, the hardest dollars." },
  { id: "start", label: "Getting Started", min: 0, blurb: "First revenue on the board." },
] as const;
type BandId = (typeof BANDS)[number]["id"] | "unranked";

function bandOf(p: Product): BandId {
  if (p.monthlyEquivUsd == null) return "unranked";
  if (p.monthlyEquivUsd >= 10000) return "10k";
  if (p.monthlyEquivUsd >= 1000) return "1k";
  if (p.monthlyEquivUsd >= 100) return "100";
  return "start";
}
function bandLabel(p: Product): string {
  const b = BANDS.find((x) => x.id === bandOf(p));
  return b ? b.label : "Not monthly-ranked";
}
function baseCountry(c: string): string {
  return c.replace(/\s*\(.*\)\s*/g, "").split("→")[0]?.split("/")[0]?.trim() ?? c;
}
function isDiaspora(c: string): boolean {
  return /diaspora|→|\/UK|\(origin\)/.test(c);
}
const FLAGS: Record<string, string> = {
  Nigeria: "🇳🇬", Egypt: "🇪🇬", "South Africa": "🇿🇦", Ghana: "🇬🇭", Kenya: "🇰🇪",
  Morocco: "🇲🇦", Rwanda: "🇷🇼", Uganda: "🇺🇬", Cameroon: "🇨🇲", Zimbabwe: "🇿🇼",
  Tunisia: "🇹🇳", Ethiopia: "🇪🇹", Zambia: "🇿🇲",
};
const money = (n: number) => "$" + n.toLocaleString("en-US");
const initials = (name: string) => name.replace(/[^A-Za-z ]/g, "").split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase() || "?";

/* ---------- Product pages: stable slug URLs ----------
   Canonical deep link is ?product=<slug> (query URLs are crawlable and
   survive refresh; #/product/<slug> is also accepted inbound and
   normalised). Filtered leaderboard links use ?country= / ?category=. */
export const slugify = (name: string) =>
  name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
const productPath = (p: Product) => `?product=${slugify(p.name)}`;
/** Short revenue period for titles/share text: "ARR", "MRR", "monthly revenue"… */
const shortType = (p: Product) => p.revenueType.split("(")[0]?.trim() || p.revenueType;
/* ---------- Maker badges ----------
   Every product page carries a badge the maker can put on their own site:
   the Open Books Africa mark, their rank (or an honest "Listed" for
   unranked / provisional listings, provisional is never ranked), the
   figure with its period, and the trust label. Light + dark, standard
   (320×96) + compact pill (280×48). The HTML embed is self-contained
   inline SVG, so it renders anywhere; the link target and the Markdown
   image URL point at SITE_URL, the public production address (badge
   images are served from /badges/<slug>-<theme>-<size>.svg there).
   SITE_URL is the ONE constant to swap if a custom domain replaces the
   Vercel address. Nothing here reads the current page address, inside
   the app shell that is an internal URL, not the public one. */
const SITE_URL = "https://open-books-africa.vercel.app";
const BADGE_BASE_URL = SITE_URL;
const productUrl = (p: Product) => `${SITE_URL}/${productPath(p)}`;
/** Absolute public URL for an asset path the bundler emitted. */
const absoluteUrl = (path: string) =>
  /^https?:\/\//.test(path) ? path : `${SITE_URL}/${path.replace(/^\.?\//, "")}`;
type BadgeTheme = "light" | "dark";
type BadgeSize = "standard" | "compact";
const BADGE_DIMS: Record<BadgeSize, { w: number; h: number }> = {
  standard: { w: 320, h: 96 },
  compact: { w: 280, h: 48 },
};
const badgePageUrl = (p: Product) => `${BADGE_BASE_URL}/?product=${slugify(p.name)}`;
const badgeImageUrl = (p: Product, theme: BadgeTheme, size: BadgeSize) =>
  `${BADGE_BASE_URL}/badges/${slugify(p.name)}-${theme}-${size}.svg`;

const escapeXml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const truncateText = (s: string, max: number) => (s.length > max ? `${s.slice(0, max - 1).trimEnd()}…` : s);

/** Figure + period for the badge, without duplicating a period the figure already spells out. */
function badgeFigure(p: Product): string {
  const type = shortType(p);
  if (p.revenueFigure.length > 20 || p.revenueFigure.toLowerCase().includes(type.toLowerCase())) {
    return p.revenueFigure;
  }
  return `${p.revenueFigure} ${type}`;
}
function badgeHeadline(p: Product, rank?: number): string {
  if (p.status === "provisional") return "Listed on Open Books Africa";
  return rank != null ? `№ ${rank} on Open Books Africa` : "Listed on Open Books Africa";
}
function badgeAlt(p: Product, rank?: number): string {
  const trust = p.status === "provisional" ? "Provisional, not ranked" : p.trustLabel;
  return `${p.name}, ${badgeHeadline(p, rank)}, ${badgeFigure(p)} (${trust}, stated ${p.dateStated})`;
}

function badgeSvg(p: Product, rank: number | undefined, theme: BadgeTheme, size: BadgeSize): string {
  const c = theme === "light"
    ? { bg: "#ffffff", border: "#e6dac6", rule: "#d3c2a4", ink: "#2a1b0e", dim: "#71604a", accent: "#1e4fd8", accentInk: "#1a44bd" }
    : { bg: "#2e2115", border: "#4a3823", rule: "#5a4630", ink: "#f1e6d2", dim: "#c9b696", accent: "#3d70d6", accentInk: "#a9c3f2" };
  const headline = escapeXml(badgeHeadline(p, rank));
  // Long composite figures (e.g. "$324 MRR; $1,886 last 30 days; …") shrink
  // and shed the date so figure + trust never overflow the badge edge.
  const rawFigure = badgeFigure(p);
  const longFigure = rawFigure.length > 14;
  const provisional = p.status === "provisional";
  const figure = escapeXml(truncateText(rawFigure,
    size === "standard" ? (longFigure ? (provisional ? 17 : 19) : 30) : (longFigure ? 20 : 26)));
  const trustLine = provisional
    ? (longFigure ? "Provisional" : "Provisional · unranked")
    : longFigure ? p.trustLabel : `${p.trustLabel} · stated ${p.dateStated}`;
  const mark = (x: number, y: number, scale: number) =>
    `<g transform="translate(${x} ${y}) scale(${scale})">`
    + `<path d="M24 12.5C20.2 9.4 14.8 8.2 6.5 9.8v27.4c8.3-1.6 13.7-.4 17.5 2.6 3.8-3 9.2-4.2 17.5-2.6V9.8c-8.3-1.6-13.7-.4-17.5 2.7Z" fill="none" stroke="${c.ink}" stroke-width="3" stroke-linejoin="round"/>`
    + `<path d="M24 12.5v27.3" fill="none" stroke="${c.ink}" stroke-width="2.4" stroke-linecap="round"/>`
    + `<path d="M11 30l5.5-5 4.5 2.5 8-8.5" fill="none" stroke="${c.accent}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`
    + `<circle cx="32.6" cy="15.4" r="2.5" fill="${c.accent}"/></g>`;
  const title = `<title>${escapeXml(badgeAlt(p, rank))}</title>`;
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
    + `<text x="92" y="52" font-family="Georgia,'Times New Roman',serif" font-size="${p.status === "provisional" || rank == null ? 16.5 : 19}" font-weight="600" fill="${c.ink}">${headline}</text>`
    + `<text x="92" y="73" font-family="-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif" font-size="12.5"><tspan font-weight="700" font-size="${longFigure ? 13 : 14.5}" fill="${c.accentInk}">${figure}</tspan><tspan fill="${c.dim}"> · ${escapeXml(trustLine)}</tspan></text>`
    + `<line x1="92" y1="83" x2="306" y2="83" stroke="${c.rule}" stroke-width="1"/>`
    + `<line x1="92" y1="86.5" x2="306" y2="86.5" stroke="${c.rule}" stroke-width="1"/>`
    + `</svg>`;
}

const badgeHtmlEmbed = (p: Product, rank: number | undefined, theme: BadgeTheme, size: BadgeSize) =>
  `<a href="${badgePageUrl(p)}" target="_blank" rel="noopener" aria-label="${escapeXml(badgeAlt(p, rank))}">\n${badgeSvg(p, rank, theme, size)}\n</a>`;
const badgeMarkdownEmbed = (p: Product, rank: number | undefined, theme: BadgeTheme, size: BadgeSize) =>
  `[![${badgeAlt(p, rank)}](${badgeImageUrl(p, theme, size)})](${badgePageUrl(p)})`;

async function copyText(text: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
  }
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

/** "Show your rank" — live previews of all four badge variants, copyable
 *  HTML (self-contained inline SVG) + Markdown embeds, SVG/PNG downloads. */
function BadgeSection({ p, rank, onClaim }: { p: Product; rank?: number; onClaim?: () => void }) {
  const [theme, setTheme] = useState<BadgeTheme>("light");
  const [size, setSize] = useState<BadgeSize>("standard");
  const [feedback, setFeedback] = useState("");
  const provisional = p.status === "provisional";
  const variants: { theme: BadgeTheme; size: BadgeSize; label: string }[] = [
    { theme: "light", size: "standard", label: "Light · Standard" },
    { theme: "dark", size: "standard", label: "Dark · Standard" },
    { theme: "light", size: "compact", label: "Light · Compact pill" },
    { theme: "dark", size: "compact", label: "Dark · Compact pill" },
  ];
  const selectedLabel = variants.find((v) => v.theme === theme && v.size === size)?.label ?? "";
  const fileBase = `open-books-africa-${slugify(p.name)}-${theme}-${size}`;
  const announce = (msg: string) => {
    setFeedback(msg);
    window.setTimeout(() => setFeedback(""), 4200);
  };
  const copyHtml = async () => {
    await copyText(badgeHtmlEmbed(p, rank, theme, size));
    announce(`HTML embed copied (${selectedLabel}), paste it into your site. It links back to this product page on Open Books Africa.`);
  };
  const copyMarkdown = async () => {
    await copyText(badgeMarkdownEmbed(p, rank, theme, size));
    announce(`Markdown copied (${selectedLabel}), for READMEs and docs. The badge image and link point at Open Books Africa.`);
  };
  const downloadSvg = () => {
    downloadBlob(new Blob([badgeSvg(p, rank, theme, size)], { type: "image/svg+xml" }), `${fileBase}.svg`);
    announce(`SVG downloaded (${selectedLabel}).`);
  };
  const downloadPng = () => {
    const { w, h } = BADGE_DIMS[size];
    const svgUrl = URL.createObjectURL(new Blob([badgeSvg(p, rank, theme, size)], { type: "image/svg+xml" }));
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = w * 2;
      canvas.height = h * 2;
      const ctx2d = canvas.getContext("2d");
      if (!ctx2d) { URL.revokeObjectURL(svgUrl); return; }
      ctx2d.drawImage(img, 0, 0, w * 2, h * 2);
      URL.revokeObjectURL(svgUrl);
      canvas.toBlob((blob) => {
        if (blob) {
          downloadBlob(blob, `${fileBase}.png`);
          announce(`PNG downloaded (${selectedLabel}, ${w * 2}×${h * 2}).`);
        }
      }, "image/png");
    };
    img.onerror = () => {
      URL.revokeObjectURL(svgUrl);
      announce("PNG export didn't work in this browser, the SVG download will.");
    };
    img.src = svgUrl;
  };
  const actionBtn = "btn-outline inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold";
  return (
    <section id="badge" aria-label={`${p.name} maker badge`} className="scroll-mt-6">
      <h2 className="font-serif-d flex items-center gap-2.5 text-[1.65rem] font-semibold leading-tight tracking-tight sm:text-[2rem]">
        <Award size={24} style={{ color: "var(--accent-deep)" }} />
        {provisional ? "Show your listing" : rank != null ? "Show your rank" : "Show your listing"}
      </h2>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--dim)]">
        {provisional
          ? <>A badge for {p.name}'s own site and README. It says “Listed” with a Provisional label, no rank, until the maker confirms the figure. Pick a variant, then copy or download it.</>
          : rank != null
            ? <>A badge for {p.name}'s own site and README: № {rank} on Open Books Africa, {badgeFigure(p)}, {p.trustLabel.toLowerCase()} and date-stamped. Pick a variant, then copy or download it.</>
            : <>A badge for {p.name}'s own site and README: listed on Open Books Africa with its figure and trust label. Pick a variant, then copy or download it.</>}
      </p>
      <div role="group" aria-label="Badge variant" className="mt-4 grid gap-2.5 sm:grid-cols-2">
        {variants.map((v) => {
          const selected = v.theme === theme && v.size === size;
          const svg = badgeSvg(p, rank, v.theme, v.size);
          return (
            <button key={v.label} type="button" aria-pressed={selected}
              aria-label={`Use ${v.label} badge for ${p.name}`}
              onClick={() => { setTheme(v.theme); setSize(v.size); }}
              className="badge-option rounded-2xl border bg-[var(--surface2)] p-3.5 text-left"
              style={{
                borderColor: selected ? "var(--accent)" : "var(--border)",
                boxShadow: selected ? "0 0 0 2px var(--accent)" : undefined,
              }}>
              <span className="mb-3 flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wide text-[var(--dim)]">{v.label}</span>
                <span className="num text-xs font-medium text-[var(--dim)]">
                  {BADGE_DIMS[v.size].w}×{BADGE_DIMS[v.size].h}{selected ? " · selected" : ""}
                </span>
              </span>
              <img src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`}
                alt={`${p.name} badge preview, ${v.label}: ${badgeAlt(p, rank)}`}
                width={BADGE_DIMS[v.size].w} height={BADGE_DIMS[v.size].h}
                className="mx-auto block h-auto w-full"
                style={{ maxWidth: BADGE_DIMS[v.size].w }} loading="lazy" decoding="async" />
            </button>
          );
        })}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2.5">
        <button type="button" onClick={copyHtml} className="btn-primary inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold"
          aria-label={`Copy HTML embed for ${p.name} badge, ${selectedLabel}`}>
          <Copy size={15} strokeWidth={2.6} /> Copy HTML embed
        </button>
        <button type="button" onClick={copyMarkdown} className={actionBtn}
          aria-label={`Copy Markdown embed for ${p.name} badge, ${selectedLabel}`}>
          <Copy size={15} strokeWidth={2.6} /> Copy Markdown
        </button>
        <button type="button" onClick={downloadSvg} className={actionBtn}
          aria-label={`Download ${p.name} badge as SVG, ${selectedLabel}`}>
          <Download size={15} strokeWidth={2.6} /> SVG
        </button>
        <button type="button" onClick={downloadPng} className={actionBtn}
          aria-label={`Download ${p.name} badge as PNG, ${selectedLabel}`}>
          <Download size={15} strokeWidth={2.6} /> PNG
        </button>
      </div>
      <p aria-live="polite" role="status" className="mt-3 min-h-5 text-sm font-semibold" style={{ color: "var(--accent-deep)" }}>{feedback}</p>
      <p className="max-w-2xl text-xs leading-relaxed text-[var(--dim)]">
        The HTML embed is self-contained and renders anywhere. Embed links and the Markdown
        badge image point at <span className="font-mono-num font-semibold">open-books-africa.vercel.app</span> and
        link back to this page, so the figure behind the badge stays date-stamped and sourced.
      </p>
      {onClaim && (
        <p className="mt-4 text-sm leading-relaxed text-[var(--dim)]">
          {provisional
            ? <>Is {p.name} yours? Claim the listing to confirm the figure, once verified, it earns a rank and the badge updates with it.</>
            : <>Maker of {p.name}? Claim this page to verify the figure and unlock the Verified badge tier.</>}{" "}
          <button type="button" onClick={onClaim}
            className="inline-flex min-h-11 items-center font-bold underline underline-offset-4" style={{ color: "var(--accent-deep)" }}>
            Claim this listing
          </button>
        </p>
      )}
    </section>
  );
}


const TRUST_EXPLAINER: Record<string, string> = {
  Verified: "This figure came from a connected payment provider via a public dashboard. Check the stated date, a stale sync is still stale.",
  Claimed: "The maker stated this figure themselves, in a post, interview or on their own site.",
  Public: "A third party, press, a directory, a profile, published this figure. The maker hasn't confirmed it here.",
  Provisional: "This figure is provisional, stale, undated, conflicting, weakly attributed, or not quite revenue (for example GMV processed). It's shown for transparency, never ranked, and needs maker confirmation.",
};

/* Claim kinds a maker can file against an existing listing. Verify/update
   require a proof link (enforced in the form and again on the server);
   contact + proof are owner-only and never published. */
type ClaimType = "verify" | "update" | "correct" | "remove";
const CLAIM_TYPES: { id: ClaimType; label: string; desc: string }[] = [
  { id: "verify", label: "This is mine: verify my figure", desc: "Confirm the listed figure is right and earn the Verified tier + badge." },
  { id: "update", label: "Update my figure", desc: "Revenue moved. Send the new figure with proof and we'll re-date the listing." },
  { id: "correct", label: "Correct my details", desc: "Name, maker, country, category or description needs fixing." },
  { id: "remove", label: "Remove my listing", desc: "Take this product off Open Books Africa entirely." },
];
const claimTypeLabel = (t: string) => CLAIM_TYPES.find((c) => c.id === t)?.label ?? t;

type Route =
  | { view: "home"; anchor?: string; country?: string; category?: string }
  | { view: "product"; slug: string };

function parseRoute(): Route {
  if (typeof window === "undefined") return { view: "home" };
  const params = new URLSearchParams(window.location.search);
  const product = params.get("product");
  if (product) return { view: "product", slug: product.toLowerCase() };
  const hash = window.location.hash;
  const hashProduct = hash.match(/^#\/product\/([a-z0-9-]+)/i);
  if (hashProduct?.[1]) return { view: "product", slug: hashProduct[1].toLowerCase() };
  const country = params.get("country") ?? undefined;
  const category = params.get("category") ?? undefined;
  const anchor = hash && !hash.startsWith("#/") ? hash.slice(1) : undefined;
  return { view: "home", anchor, country, category };
}

/* ---------- SEO: title, meta, Open Graph, Twitter, canonical, JSON-LD ---------- */
const SITE_NAME = "Open Books Africa";
const TAGLINE = "African indie products, making real money, in public.";
const HOME_TITLE = "Open Books Africa: African Indie Products Making Real Money";
const HOME_DESCRIPTION =
  "Open Books Africa is a revenue leaderboard of African indie products and solo builders sharing real revenue in public: MRR, ARR and totals, date-stamped and linked to sources.";

function upsertMeta(selector: string, attrs: Record<string, string>, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement("meta");
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function applySeo(opts: {
  title: string; description: string; canonicalPath: string;
  image: string; largeImage: boolean; noindex?: boolean; jsonLd: unknown;
}) {
  document.title = opts.title;
  upsertMeta('meta[name="description"]', { name: "description" }, opts.description);
  upsertMeta('meta[name="robots"]', { name: "robots" }, opts.noindex ? "noindex, follow" : "index, follow");
  upsertMeta('meta[property="og:site_name"]', { property: "og:site_name" }, SITE_NAME);
  upsertMeta('meta[property="og:type"]', { property: "og:type" }, "website");
  upsertMeta('meta[property="og:title"]', { property: "og:title" }, opts.title);
  upsertMeta('meta[property="og:description"]', { property: "og:description" }, opts.description);
  upsertMeta('meta[property="og:url"]', { property: "og:url" }, opts.canonicalPath);
  upsertMeta('meta[property="og:image"]', { property: "og:image" }, absoluteUrl(opts.image));
  if (opts.largeImage) {
    upsertMeta('meta[property="og:image:width"]', { property: "og:image:width" }, "1200");
    upsertMeta('meta[property="og:image:height"]', { property: "og:image:height" }, "630");
    upsertMeta('meta[property="og:image:alt"]', { property: "og:image:alt" }, `${SITE_NAME}: ${TAGLINE}`);
    upsertMeta('meta[name="twitter:image:alt"]', { name: "twitter:image:alt" }, `${SITE_NAME}: ${TAGLINE}`);
  } else {
    document.head.querySelector('meta[property="og:image:width"]')?.remove();
    document.head.querySelector('meta[property="og:image:height"]')?.remove();
    upsertMeta('meta[property="og:image:alt"]', { property: "og:image:alt" }, opts.title);
    upsertMeta('meta[name="twitter:image:alt"]', { name: "twitter:image:alt" }, opts.title);
  }
  upsertMeta('meta[name="twitter:card"]', { name: "twitter:card" }, opts.largeImage ? "summary_large_image" : "summary");
  upsertMeta('meta[name="twitter:title"]', { name: "twitter:title" }, opts.title);
  upsertMeta('meta[name="twitter:description"]', { name: "twitter:description" }, opts.description);
  upsertMeta('meta[name="twitter:image"]', { name: "twitter:image" }, absoluteUrl(opts.image));
  let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement("link");
    canonical.setAttribute("rel", "canonical");
    document.head.appendChild(canonical);
  }
  canonical.setAttribute("href", opts.canonicalPath);
  let script = document.getElementById("seo-jsonld") as HTMLScriptElement | null;
  if (!script) {
    script = document.createElement("script");
    script.id = "seo-jsonld";
    script.type = "application/ld+json";
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(opts.jsonLd);
}

/* ---------- Open Books Africa brand ----------
   Logo mark: an open book (brown ink) with a rising royal-blue ledger line
   across its pages, open books, revenue going up. Geometric strokes only,
   so it stays crisp at favicon size and inverts cleanly in dark mode via
   the theme tokens. */
function LogoMark({ className = "h-8 w-8 sm:h-9 sm:w-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" focusable="false" className={`brand-mark shrink-0 ${className}`}>
      <path
        d="M24 12.5C20.2 9.4 14.8 8.2 6.5 9.8v27.4c8.3-1.6 13.7-.4 17.5 2.6 3.8-3 9.2-4.2 17.5-2.6V9.8c-8.3-1.6-13.7-.4-17.5 2.7Z"
        fill="none" stroke="var(--text)" strokeWidth="3" strokeLinejoin="round"
      />
      <path d="M24 12.5v27.3" fill="none" stroke="var(--text)" strokeWidth="2.4" strokeLinecap="round" />
      <path
        d="M11 30l5.5-5 4.5 2.5 8-8.5"
        fill="none" stroke="var(--accent)" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"
      />
      <circle cx="32.6" cy="15.4" r="2.5" fill="var(--accent)" />
    </svg>
  );
}

function Brand({ className = "" }: { className?: string }) {
  return (
    <span className={`brand inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark />
      <span className="font-serif-d whitespace-nowrap text-[1.08rem] font-semibold leading-none tracking-tight text-[var(--text)] sm:text-[1.3rem]">
        Open Books{" "}
        <em className="font-medium" style={{ color: "var(--accent-deep)" }}>Africa</em>
      </span>
    </span>
  );
}

function SkipLink() {
  return (
    <a href="#main" className="skip-link"
      onClick={(e) => { e.preventDefault(); document.getElementById("main")?.focus({ preventScroll: true }); document.getElementById("main")?.scrollIntoView(); }}>
      Skip to content
    </a>
  );
}

function ProductLogo({ name, size = "md" }: { name: string; size?: "md" | "lg" | "xl" }) {
  const [failed, setFailed] = useState(false);
  const src = LOGOS[name];
  const cls = size === "xl" ? "h-24 w-24 rounded-3xl text-4xl"
    : size === "lg" ? "h-16 w-16 rounded-2xl text-2xl" : "h-11 w-11 rounded-xl text-base";
  const px = size === "xl" ? 96 : size === "lg" ? 64 : 44;
  if (!src || failed) {
    return <span aria-hidden className={`monogram ${cls}`}>{initials(name)}</span>;
  }
  return (
    <span className={`logo-tile ${cls}`}>
      <img src={src} alt={`${name} logo`} width={px} height={px} loading={size === "xl" ? "eager" : "lazy"} decoding="async" onError={() => setFailed(true)} />
    </span>
  );
}

function TrustBadge({ p }: { p: Product }) {
  // Provisional-trust listings carry the dashed Provisional badge instead —
  // one clear label, never two saying the same thing.
  if (p.trustLabel === "Provisional") return null;
  if (p.trustLabel === "Verified")
    return <span className="inline-flex items-center gap-1 rounded-full border border-transparent px-2 py-0.5 text-xs font-bold leading-4" style={{ color: "var(--accent-deep)", background: "var(--accent-tint)" }}><BadgeCheck size={12} strokeWidth={2.8} />Verified</span>;
  if (p.trustLabel === "Claimed")
    return <span className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-bold leading-4" style={{ color: "var(--brown)", borderColor: "var(--border-strong)" }}>Claimed</span>;
  return <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] px-2 py-0.5 text-xs font-semibold leading-4 text-[var(--dim)]">Public</span>;
}
function ProvisionalBadge() {
  return <span className="inline-flex items-center rounded-full border border-dashed px-2 py-0.5 text-xs font-bold leading-4" style={{ color: "var(--amber)", borderColor: "var(--amber)", background: "var(--amber-tint)" }}>Provisional</span>;
}

function Reveal({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") { setVisible(true); return; }
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { setVisible(true); io.disconnect(); }
    }, { threshold: 0.04, rootMargin: "0px 0px 60px 0px" });
    io.observe(el);
    const fallback = window.setTimeout(() => setVisible(true), 2500);
    return () => { io.disconnect(); window.clearTimeout(fallback); };
  }, []);
  return (
    <div ref={ref} style={delay ? { transitionDelay: `${delay}ms` } : undefined}
      className={`reveal ${visible ? "is-visible" : ""} ${className}`}>{children}</div>
  );
}

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Animated count-up that lands exactly on the real figure. The final
   value is always the accessible text, and a fallback timer lands on it
   even if IntersectionObserver never fires (below-fold stats, headless
   screenshots, older browsers), so the board never sits reading 0. */
function CountUp({ value, decimals = 0, prefix = "", suffix = "" }: {
  value: number; decimals?: number; prefix?: string; suffix?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const doneRef = useRef(false);
  const [shown, setShown] = useState(() => (prefersReducedMotion() ? value : 0));
  useEffect(() => {
    const el = ref.current;
    if (!el || value <= 0) return;
    if (prefersReducedMotion() || doneRef.current || typeof IntersectionObserver === "undefined") { setShown(value); return; }
    let raf = 0;
    const fallback = window.setTimeout(() => { doneRef.current = true; setShown(value); }, 1500);
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      let start: number | null = null;
      const tick = (now: number) => {
        if (start === null) start = now;
        const t = Math.max(0, Math.min(1, (now - start) / 800));
        setShown(Math.max(0, Math.min(value, value * (1 - Math.pow(1 - t, 3)))));
        if (t < 1) raf = requestAnimationFrame(tick);
        else { doneRef.current = true; setShown(value); }
      };
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.15 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); window.clearTimeout(fallback); };
  }, [value]);
  const finalText = `${prefix}${value.toFixed(decimals)}${suffix}`;
  return (
    <span ref={ref} className="num" aria-label={finalText}>
      <span aria-hidden="true">{prefix}{shown.toFixed(decimals)}{suffix}</span>
    </span>
  );
}

/** Slim blue scroll-progress line + back-to-top, both scroll-driven. */
function ScrollChrome() {
  const [progress, setProgress] = useState(0);
  const [showTop, setShowTop] = useState(false);
  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        setProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0);
        setShowTop(window.scrollY > 1400);
        ticking = false;
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <>
      <div aria-hidden className="scroll-progress" style={{ width: `${progress * 100}%` }} />
      {showTop && (
        <button type="button" aria-label="Back to top"
          onClick={() => window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" })}
          className="btn-primary back-to-top bottom-safe-offset-5 fixed left-3 z-40 flex h-11 w-11 items-center justify-center rounded-full shadow-lg sm:left-6">
          <ArrowUp size={17} strokeWidth={2.6} />
        </button>
      )}
    </>
  );
}

/** The board in numbers: visual ledger summary computed live from the same
   90 listings as the leaderboard. Provisional listings are always counted
   separately and never ranked; local-currency and lifetime totals are never
   converted, so combined revenue only sums solid, USD-comparable monthly
   figures. Every bar carries its figure as text, so nothing depends on
   reading the chart alone. */
function StatisticsSection({ products }: { products: Product[] }) {
  const solid = products.filter((p) => p.status === "solid");
  const provisional = products.filter((p) => p.status === "provisional");
  const usdMonthly = solid
    .filter((p) => p.monthlyEquivUsd != null)
    .sort((a, b) => (b.monthlyEquivUsd ?? 0) - (a.monthlyEquivUsd ?? 0));
  const combined = usdMonthly.reduce((sum, p) => sum + (p.monthlyEquivUsd ?? 0), 0);
  const values = usdMonthly.map((p) => p.monthlyEquivUsd ?? 0).sort((a, b) => a - b);
  const median = values.length
    ? values.length % 2
      ? values[Math.floor(values.length / 2)]
      : (values[values.length / 2 - 1] + values[values.length / 2]) / 2
    : 0;
  const top = usdMonthly[0];
  const verified = products.filter((p) => p.trustLabel === "Verified").length;
  const countryRows = [...new Set(products.map((p) => baseCountry(p.country)))]
    .map((country) => {
      const inCountry = products.filter((p) => baseCountry(p.country) === country);
      const revenue = inCountry
        .filter((p) => p.status === "solid" && p.monthlyEquivUsd != null)
        .reduce((sum, p) => sum + (p.monthlyEquivUsd ?? 0), 0);
      return {
        country,
        total: inCountry.length,
        solid: inCountry.filter((p) => p.status === "solid").length,
        provisional: inCountry.filter((p) => p.status === "provisional").length,
        revenue,
      };
    })
    .sort((a, b) => b.total - a.total || b.revenue - a.revenue || a.country.localeCompare(b.country));
  const bandRows = BANDS.map((band) => ({
    label: band.label,
    count: usdMonthly.filter((p) => bandOf(p) === band.id).length,
  }));
  const trustRows = ["Verified", "Claimed", "Public", "Provisional"].map((label) => ({
    label,
    count: products.filter((p) => p.trustLabel === label).length,
  }));
  const maxBand = Math.max(1, ...bandRows.map((r) => r.count));
  const maxCountry = Math.max(1, ...countryRows.map((r) => r.total));
  const trustColors = ["var(--accent)", "var(--brown)", "var(--border-strong)", "var(--amber)"];
  let trustAcc = 0;
  const donutStops = trustRows.map((r, i) => {
    const start = products.length ? (trustAcc / products.length) * 360 : 0;
    trustAcc += r.count;
    const end = products.length ? (trustAcc / products.length) * 360 : 0;
    return `${trustColors[i]} ${start}deg ${end}deg`;
  }).join(", ");
  const solidPct = products.length ? (solid.length / products.length) * 100 : 0;
  const highlights: { label: string; value: string; note: string }[] = [
    { label: "Combined monthly equivalent", value: `${money(combined)}/mo`, note: `across ${usdMonthly.length} solid USD listings` },
    { label: "Median monthly equivalent", value: `${money(Math.round(median))}/mo`, note: "half the board earns less, half more" },
    ...(top ? [{ label: "Highest monthly equivalent", value: `${money(top.monthlyEquivUsd ?? 0)}/mo`, note: `${top.name}, ${top.revenueFigure} ${top.revenueType}` }] : []),
    { label: "Verified via payment providers", value: String(verified), note: `of ${products.length} listings on the board` },
  ];
  return (
    <section id="statistics" aria-label="Revenue statistics" className="scroll-mt-6">
      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <h2 className="font-serif-d text-[1.65rem] font-semibold leading-tight tracking-tight sm:text-[2rem]">The board in numbers</h2>
        <p className="num text-sm font-semibold" style={{ color: "var(--accent-deep)" }}>
          {products.length} products · {countryRows.length} countries
        </p>
      </div>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--dim)]">
        The same {products.length} listings, counted up. Combined revenue only sums solid,
        USD-comparable monthly figures. Provisional listings are counted separately and never
        ranked, and local-currency totals are never converted.
      </p>

      {/* Highlight figures */}
      <div className="mt-5 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        {highlights.map((h) => (
          <div key={h.label} className="panel min-w-0 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
            <p className="kicker text-[var(--dim)]">{h.label}</p>
            <p className="font-serif-d ledger-figure num mt-2.5 whitespace-nowrap text-[1.45rem] font-semibold leading-none sm:text-[1.7rem]" style={{ color: "var(--accent-deep)" }}>{h.value}</p>
            <p className="mt-2 text-xs leading-snug text-[var(--dim)]">{h.note}</p>
          </div>
        ))}
      </div>

      {/* Solid vs provisional composition */}
      <div className="panel mt-2.5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h3 className="font-serif-d text-lg font-semibold tracking-tight">What the board is made of</h3>
          <p className="num text-xs font-semibold text-[var(--dim)]">
            {usdMonthly.length} of {solid.length} solid listings are USD-comparable monthly figures
          </p>
        </div>
        <div aria-hidden className="mt-3.5 flex h-3 overflow-hidden rounded-full bg-[var(--amber-tint)]">
          <span className="block h-full" style={{ width: `${solidPct}%`, background: "var(--accent)" }} />
        </div>
        <div className="mt-2.5 flex flex-col gap-x-5 gap-y-1.5 text-[13px] font-semibold sm:flex-row sm:flex-wrap">
          <span className="flex items-start gap-1.5">
            <span aria-hidden className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: "var(--accent)" }} />
            <span className="min-w-0"><span className="num">{solid.length} solid</span>{" "}
            <span className="font-medium text-[var(--dim)]">ranked where comparable</span></span>
          </span>
          <span className="flex items-start gap-1.5">
            <span aria-hidden className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full border border-dashed" style={{ borderColor: "var(--amber)", background: "var(--amber-tint)" }} />
            <span className="min-w-0"><span className="num">{provisional.length} provisional</span>{" "}
            <span className="font-medium text-[var(--dim)]">listed separately, never ranked</span></span>
          </span>
        </div>
      </div>

      <div className="mt-2.5 grid items-start gap-2.5 lg:grid-cols-2">
        {/* Revenue bands as ranked bars */}
        <div className="panel rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
          <h3 className="font-serif-d text-lg font-semibold tracking-tight">Revenue bands</h3>
          <p className="mt-0.5 text-xs text-[var(--dim)]">Share of the {usdMonthly.length} solid USD-comparable listings</p>
          <ul className="mt-4 space-y-3.5">
            {bandRows.map((row) => {
              const share = usdMonthly.length ? Math.round((row.count / usdMonthly.length) * 100) : 0;
              return (
                <li key={row.label}>
                  <div className="flex items-baseline justify-between gap-3 text-sm">
                    <span className="font-semibold">{row.label}</span>
                    <span className="num whitespace-nowrap font-semibold">
                      {row.count} <span className="font-medium text-[var(--dim)]">· {share}%</span>
                    </span>
                  </div>
                  <div aria-hidden className="bar-track mt-1.5">
                    <span className="bar-fill" style={{ width: `${Math.max(3, (row.count / maxBand) * 100)}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
          <div className="mt-4 space-y-1.5 border-t border-[var(--border)] pt-3 text-[13px] text-[var(--dim)]">
            <p className="flex items-baseline justify-between gap-3">
              <span>Totals and local currency <span className="text-xs">(solid, not monthly-ranked)</span></span>
              <span className="num font-semibold text-[var(--text)]">{solid.length - usdMonthly.length}</span>
            </p>
            <p className="flex items-baseline justify-between gap-3">
              <span>Provisional <span className="text-xs">(counted separately)</span></span>
              <span className="num font-semibold text-[var(--text)]">{provisional.length}</span>
            </p>
            <p className="num pt-0.5 text-xs">
              {usdMonthly.length} + {solid.length - usdMonthly.length} + {provisional.length} = {products.length} listings
            </p>
          </div>
        </div>

        {/* Trust labels: donut + legend bars */}
        <div className="panel rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
          <h3 className="font-serif-d text-lg font-semibold tracking-tight">Trust labels</h3>
          <p className="mt-0.5 text-xs text-[var(--dim)]">How each figure reached the board</p>
          <div className="mt-4 flex items-center gap-5">
            <div aria-hidden className="donut shrink-0" style={{ background: `conic-gradient(${donutStops})` }}>
              <span className="donut-hole">
                <span className="font-serif-d num block text-2xl font-semibold leading-none">{products.length}</span>
                <span className="mt-1 block text-[10px] font-bold uppercase tracking-wide text-[var(--dim)]">listings</span>
              </span>
            </div>
            <ul className="min-w-0 flex-1 space-y-2.5">
              {trustRows.map((row, i) => {
                const share = products.length ? Math.round((row.count / products.length) * 100) : 0;
                return (
                  <li key={row.label} className="flex items-baseline justify-between gap-3 text-sm">
                    <span className="inline-flex min-w-0 items-center gap-2 font-semibold">
                      <span aria-hidden className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: trustColors[i] }} />
                      {row.label}
                    </span>
                    <span className="num whitespace-nowrap font-semibold">
                      {row.count} <span className="font-medium text-[var(--dim)]">· {share}%</span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
          <p className="mt-4 border-t border-[var(--border)] pt-3 text-[13px] leading-relaxed text-[var(--dim)]">
            Verified figures come from connected payment providers. Provisional figures are
            shown for transparency and never ranked.
          </p>
        </div>
      </div>

      {/* By country: ranked bars, revenue right aligned */}
      <div className="panel mt-2.5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h3 className="font-serif-d text-lg font-semibold tracking-tight">By country</h3>
          <p className="text-xs font-semibold text-[var(--dim)]">Products, then combined solid USD/mo</p>
        </div>
        <ul className="mt-3 divide-y divide-[var(--border)]">
          {countryRows.map((row) => (
            <li key={row.country} className="py-2.5">
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="min-w-0 truncate font-semibold" title={row.country}>
                  {FLAGS[row.country] ? `${FLAGS[row.country]} ` : ""}{row.country}
                  <span className="num ml-2 text-xs font-medium text-[var(--dim)]">
                    {row.solid} solid · {row.provisional} provisional
                  </span>
                </span>
                <span className="num whitespace-nowrap font-semibold">
                  {row.total}
                  <span className="ml-2.5" style={row.revenue ? { color: "var(--accent-deep)" } : undefined}>
                    {row.revenue ? `${money(row.revenue)}/mo` : <span className="text-xs font-medium text-[var(--dim)]">no USD figure yet</span>}
                  </span>
                </span>
              </div>
              <div aria-hidden className="bar-track mt-1.5">
                <span className="bar-fill" style={{ width: `${Math.max(2, (row.total / maxCountry) * 100)}%` }} />
              </div>
            </li>
          ))}
        </ul>
        <div className="flex items-baseline justify-between gap-3 border-t-2 border-[var(--text)] pt-3 text-sm font-bold">
          <span>All {countryRows.length} countries</span>
          <span className="num whitespace-nowrap">
            {products.length}
            <span className="ml-2.5" style={{ color: "var(--accent-deep)" }}>{money(combined)}/mo</span>
          </span>
        </div>
      </div>
      <p className="mt-3 text-xs leading-relaxed text-[var(--dim)]">
        Country is the maker's base country as listed, including diaspora makers under their
        country of origin. "No USD figure yet" means no solid USD-comparable monthly figure
        for that country yet, not zero revenue. Figures as researched 24 Dec 2026.
      </p>
    </section>
  );
}
function useTheme() {
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    try { return localStorage.getItem("revenue-ledger-theme") === "dark" ? "dark" : "light"; }
    catch { return "light"; }
  });
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem("revenue-ledger-theme", theme); } catch { /* private mode */ }
  }, [theme]);
  const toggle = () => {
    if (!prefersReducedMotion()) {
      document.documentElement.classList.add("theme-animating");
      window.setTimeout(() => document.documentElement.classList.remove("theme-animating"), 340);
    }
    setTheme((t) => (t === "light" ? "dark" : "light"));
  };
  return { theme, toggle };
}

export function App() {
  const { theme, toggle } = useTheme();
  const queryClient = useQueryClient();
  const dir = useQuery({ queryKey: ["directory"], queryFn: () => api.listDirectory({}) });
  const products = useMemo(() => dir.data?.products ?? [], [dir.data]);
  const submissions = dir.data?.submissions ?? [];
  const [route, setRoute] = useState<Route>(() => parseRoute());
  const homeScrollRef = useRef(0);
  const lastProductSlugRef = useRef<string | null>(null);
  const [query, setQuery] = useState("");
  const [country, setCountry] = useState(() => {
    const r = parseRoute();
    return r.view === "home" && r.country ? r.country : "all";
  });
  const [category, setCategory] = useState(() => {
    const r = parseRoute();
    return r.view === "home" && r.category ? r.category : "all";
  });
  const [trust, setTrust] = useState("all");
  const [band, setBand] = useState("all");
  const [base, setBase] = useState("all");
  const [showProvisional, setShowProvisional] = useState(true);

  const scrollToAnchor = (anchor: string, instant = false) => {
    requestAnimationFrame(() => window.setTimeout(() => {
      document.getElementById(anchor)?.scrollIntoView({
        behavior: instant || prefersReducedMotion() ? "auto" : "smooth", block: "start",
      });
    }, 40));
  };
  // Browser back/forward: re-read the URL and restore the right view/scroll.
  useEffect(() => {
    const onPop = () => {
      const r = parseRoute();
      setRoute(r);
      if (r.view === "product") { window.scrollTo(0, 0); return; }
      if (r.country) setCountry(r.country);
      if (r.category) setCategory(r.category);
      if (r.anchor) scrollToAnchor(r.anchor);
      else if (r.country || r.category) scrollToAnchor("leaderboard");
      else requestAnimationFrame(() => window.scrollTo(0, homeScrollRef.current));
      // Restore focus to the product link the visitor came from.
      if (lastProductSlugRef.current) {
        const slug = lastProductSlugRef.current;
        window.setTimeout(() => {
          document.querySelector<HTMLElement>(`[data-product-slug="${slug}"]`)?.focus({ preventScroll: true });
        }, 90);
      }
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable)) return;
      const search = document.getElementById("leaderboard-search");
      if (search) { e.preventDefault(); search.focus(); search.scrollIntoView({ block: "center", behavior: prefersReducedMotion() ? "auto" : "smooth" }); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const [showForm, setShowForm] = useState(false);
  const [formKind, setFormKind] = useState<"submit" | "claim">("submit");
  const [claimType, setClaimType] = useState<ClaimType>("verify");
  const [notice, setNotice] = useState("");
  const [formError, setFormError] = useState("");
  // Public-site fallback: if submission storage is unavailable (the
  // /api/submit function answers storage_unavailable, or the network
  // fails), the form must never fake success or silently drop the
  // maker's details — it offers a prefilled email + copy instead.
  // In the Muse artifact submissions save to the database, so this
  // path never triggers there.
  const [submitFallback, setSubmitFallback] = useState<string | null>(null);
  const [fallbackCopied, setFallbackCopied] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [form, setForm] = useState({ productName: "", maker: "", country: "", category: "", productUrl: "", revenueFigure: "", revenueType: "MRR", paymentProvider: "", proofUrl: "", contact: "" });

  const submit = useMutation({
    mutationFn: () => api.submitListing({ kind: formKind, claimType: formKind === "claim" ? claimType : "", ...form }),
    onSuccess: () => {
      setNotice(formKind === "claim"
        ? claimType === "remove"
          ? "Removal request received, it's pending review. We'll confirm it's really you via your contact before anything comes down."
          : "Claim received, it's pending review, so nothing public has changed yet. We'll check your proof, contact you if needed, and once approved your page and badge update (Verified tier where the proof supports it)."
        : "Submission received, it's pending review, not on the leaderboard yet.");
      setForm({ productName: "", maker: "", country: "", category: "", productUrl: "", revenueFigure: "", revenueType: "MRR", paymentProvider: "", proofUrl: "", contact: "" });
      setShowForm(false);
      setSubmitFallback(null);
      setFieldErrors({});
      window.setTimeout(() => document.getElementById("submit-notice")?.focus({ preventScroll: true }), 60);
    },
    onError: (e) => {
      const message = e instanceof Error ? e.message : "";
      if (message.includes("storage_unavailable")) {
        const lines = [
          formKind === "claim" ? `Open Books Africa claim, ${claimTypeLabel(claimType)}` : "Open Books Africa product submission",
          `Product: ${form.productName}`,
          `Maker: ${form.maker}`,
          `Country: ${form.country}`,
          `Category: ${form.category}`,
          form.productUrl ? `Product URL: ${form.productUrl}` : "",
          `Revenue: ${form.revenueFigure} (${form.revenueType})`,
          form.paymentProvider ? `Payment provider: ${form.paymentProvider}` : "",
          form.proofUrl ? `Proof link: ${form.proofUrl}` : "",
          `Contact: ${form.contact}`,
        ].filter(Boolean).join("\n");
        setSubmitFallback(lines);
        setFallbackCopied(false);
        setFormError("Online submission storage isn't switched on yet, so nothing was sent or saved. Your details are still here, send them by email or copy them below so they aren't lost.");
      } else {
        setFormError(message || "Couldn't save. Try again.");
      }
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["directory"] }),
  });

  const countries = useMemo(() => [...new Set(products.map((p) => baseCountry(p.country)))].sort(), [products]);
  const categories = useMemo(() => [...new Set(products.map((p) => p.category))].sort(), [products]);
  const combined = products.filter((p) => p.status === "solid" && p.monthlyEquivUsd != null).reduce((s, p) => s + (p.monthlyEquivUsd ?? 0), 0);
  const verifiedCount = products.filter((p) => p.trustLabel === "Verified").length;
  const solidRanked = useMemo(
    () => products.filter((p) => p.status === "solid" && p.monthlyEquivUsd != null).sort((a, b) => (b.monthlyEquivUsd ?? 0) - (a.monthlyEquivUsd ?? 0)),
    [products],
  );
  const podium = solidRanked.slice(0, 3);

  const filtered = products.filter((p) => {
    if (!showProvisional && p.status === "provisional") return false;
    if (country !== "all" && baseCountry(p.country) !== country) return false;
    if (category !== "all" && p.category !== category) return false;
    if (trust !== "all" && p.trustLabel !== trust) return false;
    if (band !== "all" && bandOf(p) !== band) return false;
    if (base === "diaspora" && !isDiaspora(p.country)) return false;
    if (base === "africa" && isDiaspora(p.country)) return false;
    const q = query.trim().toLowerCase();
    if (q && !`${p.name} ${p.maker} ${p.category} ${p.country} ${p.description}`.toLowerCase().includes(q)) return false;
    return true;
  });
  // Within every band, solid listings come first (by monthly-equivalent);
  // provisional listings follow, clearly marked and never ranked — a stale
  // or unverified headliner can never sit above a solid product.
  const solidFirst = (a: Product, b: Product) =>
    (a.status === b.status ? 0 : a.status === "solid" ? -1 : 1)
    || (b.monthlyEquivUsd ?? 0) - (a.monthlyEquivUsd ?? 0);
  const ranked = filtered.filter((p) => p.monthlyEquivUsd != null).sort(solidFirst);
  const unranked = filtered.filter((p) => p.monthlyEquivUsd == null).sort(solidFirst);
  // Rank is the overall position among solid, USD-comparable listings, so
  // filtering never renumbers a product into a misleading "#1" — and
  // provisional listings never receive a rank at all.
  const rankOf = new Map(solidRanked.map((p, i) => [p.id, i + 1]));
  const filtersActive = Boolean(query) || country !== "all" || category !== "all" || trust !== "all" || band !== "all" || base !== "all" || !showProvisional;
  const activeFilterCount = [Boolean(query), country !== "all", category !== "all", trust !== "all", band !== "all", base !== "all", !showProvisional].filter(Boolean).length;

  const validateField = (k: keyof typeof form, value: string): string => {
    const v = value.trim();
    const requiredLabels: Partial<Record<keyof typeof form, string>> = {
      productName: "Add the product name.", maker: "Add the maker name.",
      country: "Add the country.", category: "Add a category.",
      revenueFigure: "Add the revenue figure, e.g. $1,200.",
      contact: "Add an email or @handle so we can reach you.",
    };
    if (requiredLabels[k] && !v) return requiredLabels[k] ?? "";
    if (k === "proofUrl" && !v && formKind === "claim" && (claimType === "verify" || claimType === "update")) {
      return "Add a proof link, a public post or dashboard link showing the figure. Never a password or API key.";
    }
    if ((k === "productUrl" || k === "proofUrl") && v) {
      try { const u = new URL(v); if (u.protocol !== "http:" && u.protocol !== "https:") throw new Error(); }
      catch { return "Enter a full link starting with https://"; }
    }
    if (k === "contact" && v) {
      const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
      const isHandle = /^@[A-Za-z0-9_.-]{2,}$/.test(v);
      if (!isEmail && !isHandle) return "Enter a valid email (you@example.com) or an @handle.";
    }
    return "";
  };
  function onSubmitForm(e: FormEvent) {
    e.preventDefault();
    const errors: Record<string, string> = {};
    (Object.keys(form) as (keyof typeof form)[]).forEach((k) => {
      const err = validateField(k, form[k]);
      if (err) errors[k] = err;
    });
    setFieldErrors(errors);
    const firstBad = Object.keys(errors)[0];
    if (firstBad) {
      setFormError("A few fields need attention, they're marked below. Nothing was sent yet.");
      const idMap: Record<string, string> = { productName: "f-name", maker: "f-maker", country: "f-country", category: "f-category", productUrl: "f-url", revenueFigure: "f-rev", revenueType: "f-revtype", paymentProvider: "f-pay", proofUrl: "f-proof", contact: "f-contact" };
      document.getElementById(idMap[firstBad] ?? "")?.focus();
      return;
    }
    setFormError("");
    submit.mutate();
  }
  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => {
    const value = e.target.value;
    setForm((f) => ({ ...f, [k]: value }));
    // Clear an error as soon as it's fixed; never raise one mid-typing.
    setFieldErrors((errs) => (errs[k] && !validateField(k, value) ? { ...errs, [k]: "" } : errs));
  };
  const blurField = (k: keyof typeof form) => (e: { target: { value: string } }) =>
    setFieldErrors((errs) => ({ ...errs, [k]: validateField(k, e.target.value) }));
  const fieldErrorEl = (k: string, id: string) =>
    fieldErrors[k] ? <p id={id} role="alert" className="field-error mt-1.5 text-sm font-semibold">{fieldErrors[k]}</p> : null;
  const openSubmit = (kind: "submit" | "claim") => {
    setFormKind(kind); if (kind === "claim") setClaimType("verify"); setShowForm(true);
    setSubmitFallback(null); setFormError("");
    requestAnimationFrame(() => {
      document.getElementById("submit")?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
      window.setTimeout(() => document.getElementById("f-name")?.focus({ preventScroll: true }), prefersReducedMotion() ? 60 : 450);
    });
  };
  /* Page navigation. Links carry real hrefs (?product=<slug>) so direct
     load / refresh / open-in-new-tab work; clicks are intercepted for a
     smooth in-app transition with history pushState (back/forward safe). */
  const goProduct = (p: Product, anchor?: string) => (e: { preventDefault: () => void }) => {
    e.preventDefault();
    if (route.view === "home") homeScrollRef.current = window.scrollY;
    lastProductSlugRef.current = slugify(p.name);
    window.history.pushState(null, "", productPath(p) + (anchor ? `#${anchor}` : ""));
    setRoute({ view: "product", slug: slugify(p.name) });
    window.scrollTo(0, 0);
  };
  const goHome = (opts: { anchor?: string; country?: string; category?: string } = {}) =>
    (e: { preventDefault: () => void }) => {
      e.preventDefault();
      const params = new URLSearchParams();
      if (opts.country) params.set("country", opts.country);
      if (opts.category) params.set("category", opts.category);
      const qs = params.toString();
      window.history.pushState(null, "", `${window.location.pathname}${qs ? `?${qs}` : ""}${opts.anchor ? `#${opts.anchor}` : ""}`);
      if (opts.country) { setCountry(opts.country); setCategory("all"); }
      if (opts.category) { setCategory(opts.category); setCountry("all"); }
      if (opts.country || opts.category) {
        setQuery(""); setTrust("all"); setBand("all"); setBase("all"); setShowProvisional(true);
      }
      setRoute({ view: "home", anchor: opts.anchor, country: opts.country, category: opts.category });
      if (opts.anchor) scrollToAnchor(opts.anchor, route.view === "product");
      else window.scrollTo(0, 0);
    };
  const claimProduct = (p: Product) => () => {
    setForm((f) => ({ ...f, productName: p.name, maker: p.maker, country: baseCountry(p.country), category: p.category }));
    setFormKind("claim"); setClaimType("verify"); setShowForm(true);
    window.history.pushState(null, "", `${window.location.pathname}#submit`);
    setRoute({ view: "home", anchor: "submit" });
    scrollToAnchor("submit", true);
  };
  const submitFromProduct = () => {
    setFormKind("submit"); setShowForm(true);
    window.history.pushState(null, "", `${window.location.pathname}#submit`);
    setRoute({ view: "home", anchor: "submit" });
    scrollToAnchor("submit", true);
  };
  const inputCls = "h-11 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-3.5 text-base text-[var(--text)] placeholder:text-[var(--dim)] transition";
  const labelCls = "mb-1.5 block text-sm font-bold text-[var(--text)]";
  const selectCls = (active: boolean) =>
    `filter-chip h-11 w-auto max-w-[12.5rem] shrink-0 cursor-pointer truncate rounded-full border pl-3.5 pr-8 text-base font-semibold sm:max-w-[14rem] sm:text-sm ${
      active
        ? "border-[var(--accent)] bg-[var(--accent-tint)] text-[var(--accent-deep)]"
        : "border-[var(--border-strong)] bg-[var(--surface)] text-[var(--text)] hover:border-[var(--brown)]"
    }`;
  const clearFilters = () => { setQuery(""); setCountry("all"); setCategory("all"); setTrust("all"); setBand("all"); setBase("all"); setShowProvisional(true); };

  const listSignature = [query, country, category, trust, band, base, showProvisional].join("|");
  /* Scale-proof board: cap each band's initial render (catalogue is growing
     toward ~100) with a show-more; search/filter always run across the full
     set and filtered views show every match. Counts stay exact. */
  const BAND_PAGE = 15;
  const [bandVisible, setBandVisible] = useState<Record<string, number>>({});
  const [visibleSig, setVisibleSig] = useState(listSignature);
  if (visibleSig !== listSignature) { setVisibleSig(listSignature); setBandVisible({}); }
  const visibleCount = (key: string, total: number) =>
    filtersActive ? total : Math.min(bandVisible[key] ?? BAND_PAGE, total);
  const showMore = (key: string, total: number) => () =>
    setBandVisible((v) => ({ ...v, [key]: Math.min((v[key] ?? BAND_PAGE) + 30, total) }));
  const row = (p: Product, index = 0) => {
    const rank = rankOf.get(p.id);
    const flag = FLAGS[baseCountry(p.country)];
    return (
      <a key={`${p.id}-${listSignature}`} href={productPath(p)} onClick={goProduct(p)} data-product-slug={slugify(p.name)}
        style={{ animationDelay: `${Math.min(index, 10) * 35}ms` }}
        aria-label={`View ${p.name} revenue page, ${p.revenueFigure} ${p.revenueType}, ${p.trustLabel}${p.status === "provisional" ? ", provisional, not ranked" : rank != null ? `, ranked number ${rank} overall` : ", not monthly-ranked"}`}
        className="row-item grid w-full grid-cols-[1.9rem_2.5rem_minmax(0,1fr)_6.1rem] items-center gap-x-2.5 border-b border-[var(--border)] px-3 py-3 text-left last:border-b-0 sm:grid-cols-[2.75rem_2.75rem_minmax(0,1fr)_9rem] sm:gap-x-3.5 sm:px-4">
        <span className="relative flex items-center justify-end">
          <span className={`font-serif-d text-xl font-semibold leading-none sm:text-[1.35rem] ${rank != null ? "rank-num" : "text-[var(--dim)]"}`}>
            {rank ?? "·"}
          </span>
          {rank != null && filtersActive && <span className="absolute right-0 top-full mt-0.5 whitespace-nowrap text-[8px] font-bold uppercase tracking-[.08em] text-[var(--dim)]">overall</span>}
        </span>
        <ProductLogo name={p.name} />
        <span className="min-w-0">
          <span className="flex min-h-6 flex-wrap items-center gap-x-2 gap-y-0.5">
            <span className="row-name max-w-full truncate text-[15px] font-bold leading-6 tracking-tight text-[var(--text)]" title={p.name}>{p.name}</span>
            <TrustBadge p={p} />
            {p.status === "provisional" && <ProvisionalBadge />}
          </span>
          <span className="mt-0.5 line-clamp-1 text-[13px] leading-5 text-[var(--dim)] sm:line-clamp-2" title={p.description}>{p.description}</span>
          <span className="mt-0.5 block truncate text-xs font-medium leading-4 text-[var(--dim)]" title={`${p.maker} · ${p.country} · ${p.category}`}>
            <span className="font-semibold text-[var(--text)]">{p.maker}</span>{" · "}{flag ? `${flag} ` : ""}{p.country}{" · "}{p.category}{isDiaspora(p.country) ? " · Diaspora" : ""}
          </span>
        </span>
        <span className="min-w-0 text-right">
          <span className={`row-figure font-mono-num block break-words font-semibold text-[var(--text)] ${p.revenueFigure.length > 14 ? "text-[13px] leading-4" : "text-[15px] leading-5 sm:text-base"}`} title={`${p.revenueFigure} ${p.revenueType}`}>{p.revenueFigure}</span>
          <span className="mt-0.5 block truncate text-[11px] leading-4 text-[var(--dim)]" title={`${p.revenueType}, stated ${p.dateStated}`}>{shortType(p)} · {p.dateStated}</span>
          <span className="mt-0.5 inline-flex items-center justify-end gap-0.5 whitespace-nowrap text-[11px] font-bold leading-4" style={{ color: "var(--accent-deep)" }}>
            {bandLabel(p) === "Not monthly-ranked" ? "Not ranked" : bandLabel(p)}<ArrowUpRight size={12} className="row-arrow shrink-0" />
          </span>
        </span>
      </a>
    );
  };

  const stats: { value: number; decimals?: number; prefix?: string; suffix?: string; label: string }[] = [
    { value: products.length, label: "products listed" },
    { value: countries.length, label: "countries represented" },
    { value: combined / 1000, decimals: 1, prefix: "$", suffix: "K/mo", label: "combined monthly, solid USD" },
    { value: verifiedCount, label: "verified via providers" },
  ];

  /* ----- Product page routing + SEO ----- */
  // Prev/next + ItemList order mirrors the board: solid ranked, solid
  // totals/local-currency, then provisional (monthly first). Provisional
  // listings are never interleaved into the ranked order.
  const orderedAll = useMemo(() => [
    ...solidRanked,
    ...products.filter((p) => p.status === "solid" && p.monthlyEquivUsd == null),
    ...products.filter((p) => p.status === "provisional")
      .sort((a, b) => (b.monthlyEquivUsd ?? -1) - (a.monthlyEquivUsd ?? -1)),
  ], [products, solidRanked]);
  const currentProduct = route.view === "product"
    ? products.find((p) => slugify(p.name) === route.slug) : undefined;
  const currentRank = currentProduct ? rankOf.get(currentProduct.id) : undefined;
  const currentIndex = currentProduct ? orderedAll.findIndex((p) => p.id === currentProduct.id) : -1;
  const prevProduct = currentIndex > 0 ? orderedAll[currentIndex - 1] : undefined;
  const nextProduct = currentIndex >= 0 && currentIndex < orderedAll.length - 1 ? orderedAll[currentIndex + 1] : undefined;
  const related = useMemo(() => {
    if (!currentProduct) return [];
    const scored = products.filter((p) => p.id !== currentProduct.id).map((p) => ({
      p,
      score: (baseCountry(p.country) === baseCountry(currentProduct.country) ? 2 : 0)
        + (p.category === currentProduct.category ? 2 : 0)
        + (bandOf(p) === bandOf(currentProduct) ? 1 : 0),
    })).filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score || (b.p.monthlyEquivUsd ?? -1) - (a.p.monthlyEquivUsd ?? -1));
    return scored.slice(0, 4).map((x) => x.p);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [products, currentProduct?.id]);

  useEffect(() => {
    const basePath = `${SITE_URL}/`;
    if (route.view === "product") {
      if (!currentProduct) {
        if (products.length > 0) {
          applySeo({
            title: `Product not found | ${SITE_NAME}`,
            description: HOME_DESCRIPTION, canonicalPath: basePath,
            image: ogDefault, largeImage: true, noindex: true,
            jsonLd: { "@context": "https://schema.org", "@type": "WebPage", name: "Product not found" },
          });
        }
        return;
      }
      const p = currentProduct;
      const rankText = currentRank != null ? ` Ranked #${currentRank} on Open Books Africa, the leaderboard of African indie products sharing revenue in public.` : " Listed on Open Books Africa, the leaderboard of African indie products sharing revenue in public.";
      const title = `${p.name} Revenue: ${p.revenueFigure} ${shortType(p)} | ${SITE_NAME}`;
      const description = `${p.name} by ${p.maker} (${p.country}) reported ${p.revenueFigure} ${p.revenueType}, stated ${p.dateStated} (${p.trustLabel}).${rankText} ${p.description}.`;
      const canonicalPath = productUrl(p);
      const logo = LOGOS[p.name];
      const ogLogo = logo && !logo.endsWith(".svg") ? logo : undefined;
      applySeo({
        title, description, canonicalPath,
        image: ogLogo ?? ogDefault, largeImage: !ogLogo,
        jsonLd: {
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "SoftwareApplication",
              name: p.name, description: p.description, applicationCategory: p.category,
              isPartOf: { "@type": "WebSite", name: SITE_NAME },
              ...(p.productUrl ? { url: p.productUrl } : {}),
              ...(p.maker && !/not named/i.test(p.maker) ? { author: { "@type": "Person", name: p.maker } } : {}),
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: SITE_NAME, item: basePath },
                { "@type": "ListItem", position: 2, name: p.name, item: canonicalPath },
              ],
            },
          ],
        },
      });
      return;
    }
    applySeo({
      title: HOME_TITLE, description: HOME_DESCRIPTION, canonicalPath: basePath,
      image: ogDefault, largeImage: true,
      jsonLd: {
        "@context": "https://schema.org",
        "@graph": [
          { "@type": "WebSite", name: SITE_NAME, description: HOME_DESCRIPTION, url: basePath },
          {
            "@type": "ItemList",
            name: "Open Books Africa: African indie products revenue leaderboard",
            description: HOME_DESCRIPTION,
            numberOfItems: orderedAll.length,
            itemListElement: orderedAll.map((p, i) => ({
              "@type": "ListItem", position: i + 1, name: p.name,
              url: productUrl(p),
            })),
          },
        ],
      },
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route, products]);

  if (route.view === "product") {
    return (
      <ProductPage
        product={currentProduct} slug={route.slug} rank={currentRank}
        related={related} prev={prevProduct} next={nextProduct}
        rankOf={rankOf} loading={dir.isPending} error={Boolean(dir.error)}
        onRetry={() => dir.refetch()}
        theme={theme} onToggleTheme={toggle}
        goProduct={goProduct} goHome={goHome}
        onClaim={currentProduct ? claimProduct(currentProduct) : undefined}
        onSubmit={submitFromProduct}
      />
    );
  }

  return (
    <div className="hero-wash min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <SkipLink />
      <ScrollChrome />
      <SafeAreaTopScrim backgroundColor={theme === "dark" ? "#251a10" : "#faf7f1"} />
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Masthead */}
        <header className="pt-4">
          <div className="flex items-center justify-between gap-3 pb-3">
            <Brand />
            <div className="flex shrink-0 items-center gap-2">
              <button type="button" onClick={toggle}
                aria-label={theme === "light" ? "Switch to dark theme" : "Switch to light theme"}
                className="btn-outline flex h-11 w-11 items-center justify-center rounded-full">
                {theme === "light" ? <Moon size={17} /> : <Sun size={17} />}
              </button>
              <button type="button" onClick={() => openSubmit("submit")} className="btn-outline inline-flex h-11 items-center gap-1 whitespace-nowrap rounded-full px-4 text-sm font-bold">
                Submit<span className="hidden sm:inline"> your product</span>
              </button>
            </div>
          </div>
          <div className="ledger-hero rule-double pb-1 pl-4 pt-5 sm:pl-8 sm:pt-7">
            <p className="hero-in kicker mb-3 text-[var(--dim)]"><span className="folio normal-case tracking-normal">Folio № 01</span> · Revenue leaderboard · 24 Dec 2026</p>
            <h1 className="hero-in font-serif-d display-serif max-w-3xl text-balance text-[2rem] font-semibold leading-[1.08] sm:text-5xl sm:leading-[1.05]" style={{ animationDelay: "60ms" }}>
              African indie products, making <em className="font-medium" style={{ color: "var(--accent-deep)" }}>real money</em>, in public.
            </h1>
            <div className="mt-4 flex flex-col gap-4 pb-5 sm:flex-row sm:items-end sm:justify-between sm:pb-6">
              <p className="hero-in max-w-xl text-pretty text-[15px] leading-relaxed text-[var(--dim)] sm:text-base" style={{ animationDelay: "120ms" }}>
                Open Books Africa is a leaderboard of solo builders and small teams sharing their revenue out loud.
                Every figure is date-stamped and linked to its source. Nothing here pretends to be live.
              </p>
              <div className="hero-in flex shrink-0 flex-nowrap gap-2 sm:gap-2.5" style={{ animationDelay: "220ms" }}>
                <a href="#leaderboard" className="btn-primary inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-3.5 py-2 text-[13px] font-bold sm:px-4 sm:text-sm">
                  Explore the leaderboard <ArrowRight size={17} strokeWidth={2.6} className="btn-arrow" />
                </a>
                <button type="button" onClick={() => openSubmit("claim")} className="btn-outline inline-flex min-h-11 items-center justify-center rounded-full px-3.5 py-2 text-[13px] font-bold sm:px-4 sm:text-sm">
                  Claim a listing
                </button>
              </div>
            </div>
          </div>
          {products.length > 0 ? (
            <section aria-label="Directory stats" className="stat-strip grid grid-cols-4 border-y border-[var(--border)]">
              {stats.map((stat, i) => (
                <div key={stat.label}
                  className={`hero-in min-w-0 py-3.5 sm:py-4 ${i === 0 ? "pl-0 pr-3" : "border-l border-[var(--border)] px-3 sm:px-4"}`}
                  style={{ animationDelay: `${320 + i * 90}ms` }}>
                  <div className="font-serif-d whitespace-nowrap text-[1.02rem] font-semibold leading-none tracking-tight sm:text-[2rem]">
                    <CountUp value={stat.value} decimals={stat.decimals} prefix={stat.prefix} suffix={stat.suffix} />
                  </div>
                  <div className="mt-1.5 max-w-56 text-pretty text-[11px] font-medium leading-snug text-[var(--dim)] sm:text-xs">{stat.label}</div>
                </div>
              ))}
            </section>
          ) : dir.isPending ? (
            <div aria-label="Loading directory" className="grid grid-cols-4 gap-px border-y border-[var(--border)]">
              {[0, 1, 2, 3].map((i) => <div key={i} className="skeleton h-[4.5rem]" />)}
            </div>
          ) : null}
        </header>

        <main id="main" tabIndex={-1} className="pb-4 outline-none">
          {dir.error && (
            <p role="alert" className="py-14 text-center">Couldn't load Open Books Africa.{" "}
              <button type="button" className="font-bold underline" style={{ color: "var(--accent-deep)" }} onClick={() => dir.refetch()}>Try again</button>
            </p>
          )}
          {dir.data && products.length === 0 && <p className="py-14 text-center text-[var(--dim)]">No listings on Open Books Africa yet.</p>}

          {podium.length === 3 && (
            <Reveal className="mt-9 sm:mt-11">
              <section aria-label="Top of the board">
                <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                  <h2 className="font-serif-d text-[1.65rem] font-semibold leading-tight tracking-tight sm:text-[2rem]">Top of the board</h2>
                  <p className="text-sm text-[var(--dim)]">Highest monthly-equivalent figures among solid, USD-comparable listings.</p>
                </div>
                <div className="mt-4 grid gap-2.5 sm:grid-cols-3 sm:gap-3">
                  {podium.map((p, i) => {
                    const flag = FLAGS[baseCountry(p.country)];
                    return (
                      <Reveal key={p.id} delay={i * 110} className="h-full">
                      <a href={productPath(p)} onClick={goProduct(p)} data-product-slug={slugify(p.name)} aria-label={`View ${p.name} revenue page, ${p.revenueFigure} ${p.revenueType}, ${p.trustLabel}, ranked number ${i + 1}`}
                        className="podium-card flex h-full w-full flex-col rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 text-left sm:p-5">
                        <span className="flex items-center justify-between">
                          <ProductLogo name={p.name} />
                          <span className="rank-num font-serif-d flex items-baseline gap-1 text-[2rem] font-semibold leading-none"><span aria-hidden className="folio text-lg" style={{ color: "var(--dim)" }}>№</span>{i + 1}</span>
                        </span>
                        <span className="mt-3 block truncate text-base font-bold leading-6 tracking-tight" title={p.name}>{p.name}</span>
                        <span className="mt-0.5 line-clamp-2 min-h-5 text-[13px] leading-5 text-[var(--dim)]" title={`${p.maker} · ${p.country}`}>{p.maker} · {flag ? `${flag} ` : ""}{p.country}</span>
                        <span className="mt-auto block pt-3">
                          <span className="podium-figure ledger-figure font-serif-d display-serif block truncate text-[1.85rem] font-semibold leading-none sm:text-[2.1rem]" title={p.revenueFigure}>{p.revenueFigure}</span>
                          <span className="mt-2 flex flex-wrap items-center gap-2 text-xs font-medium leading-4 text-[var(--dim)]">
                            {p.revenueType} · {p.dateStated} <TrustBadge p={p} />
                          </span>
                        </span>
                      </a>
                      </Reveal>
                    );
                  })}
                </div>
              </section>
            </Reveal>
          )}

          {products.length > 0 && (
            <Reveal className="mt-7 sm:mt-9">
              <section aria-label="For makers: claim your page, get your badge"
                className="panel ledger-hero flex flex-col gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] py-4 pl-6 pr-4 sm:flex-row sm:items-center sm:justify-between sm:pl-8 sm:pr-5">
                <div className="max-w-xl">
                  <h2 className="font-serif-d flex items-center gap-2 text-xl font-semibold tracking-tight sm:text-2xl">
                    <Award size={21} style={{ color: "var(--accent-deep)" }} /> Makers: claim your page, get your badge.
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--dim)]">
                    Every listing has a badge for your own site, rank, figure and trust label, in light or dark.
                    Claim your page to verify your figure, fix your details, and unlock the Verified tier.
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap gap-2.5">
                  <button type="button" onClick={() => openSubmit("claim")} className="btn-primary inline-flex min-h-11 items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-bold">
                    Claim your listing <ArrowRight size={15} strokeWidth={2.6} className="btn-arrow" />
                  </button>
                  {podium[0] && (
                    <a href={`${productPath(podium[0])}#badge`} onClick={goProduct(podium[0], "badge")}
                      aria-label={`See ${podium[0].name}'s maker badge`}
                      className="btn-outline inline-flex min-h-11 items-center rounded-full px-5 py-2.5 text-sm font-bold">
                      See a badge
                    </a>
                  )}
                </div>
              </section>
            </Reveal>
          )}

          {products.length > 0 && (
            <section id="leaderboard" aria-label="Leaderboard" className="scroll-mt-6 pt-10 sm:pt-12">
              <Reveal>
                <h2 className="font-serif-d text-[1.65rem] font-semibold leading-tight tracking-tight sm:text-[2rem]">The leaderboard</h2>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-[var(--dim)]">
                  Ranked by monthly-equivalent revenue where figures are comparable, grouped by milestone.
                  Provisional listings are marked, listed after solid ones, and never ranked.
                  Open any product for its own page, source, date and story.
                </p>
              </Reveal>

              {/* Search & filters, deliberately static (not sticky), so it never
                  overlaps the list while scrolling. Compact two-column grid on
                  phones; every control is the same 40px height. */}
              <div className="panel mt-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-2.5 sm:p-3">
                <div className="relative">
                  <Search size={17} aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--dim)]" />
                  <input id="leaderboard-search" type="search" autoComplete="off" enterKeyHint="search"
                    aria-label="Search products, makers or categories" placeholder="Search product or maker…"
                    value={query} onChange={(e) => setQuery(e.target.value)}
                    className="h-12 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface2)] pl-10 pr-12 text-base font-medium text-[var(--text)] placeholder:text-[var(--dim)]" />
                  {!query && (
                    <kbd aria-hidden className="pointer-events-none absolute right-3.5 top-1/2 hidden h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md border border-[var(--border-strong)] bg-[var(--surface)] text-xs font-bold text-[var(--dim)] sm:flex">/</kbd>
                  )}
                  {query && (
                    <button type="button" aria-label="Clear search" onClick={() => setQuery("")}
                      className="fade-in absolute right-0.5 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-[var(--dim)] transition hover:bg-[var(--surface2)] hover:text-[var(--text)]">
                      <X size={16} strokeWidth={2.8} />
                    </button>
                  )}
                </div>
                <div className="chip-row mt-2.5 flex items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0" aria-label="Filters">
                  <select aria-label="Filter by country" value={country} onChange={(e) => setCountry(e.target.value)} className={selectCls(country !== "all")}>
                    <option value="all">Country</option>{countries.map((c) => <option key={c} value={c}>{FLAGS[c] ? `${FLAGS[c]} ` : ""}{c}</option>)}
                  </select>
                  <select aria-label="Filter by category" value={category} onChange={(e) => setCategory(e.target.value)} className={selectCls(category !== "all")}>
                    <option value="all">Category</option>{categories.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <select aria-label="Filter by trust label" value={trust} onChange={(e) => setTrust(e.target.value)} className={selectCls(trust !== "all")}>
                    <option value="all">Trust</option><option>Verified</option><option>Claimed</option><option>Public</option>
                  </select>
                  <select aria-label="Filter by revenue band" value={band} onChange={(e) => setBand(e.target.value)} className={selectCls(band !== "all")}>
                    <option value="all">Revenue</option>
                    {BANDS.map((b) => <option key={b.id} value={b.id}>{b.label}</option>)}
                    <option value="unranked">Not monthly-ranked</option>
                  </select>
                  <select aria-label="Filter by maker base" value={base} onChange={(e) => setBase(e.target.value)} className={selectCls(base !== "all")}>
                    <option value="all">Based</option>
                    <option value="africa">Based in Africa</option>
                    <option value="diaspora">African diaspora</option>
                  </select>
                  <button type="button" role="switch" aria-checked={showProvisional}
                    aria-label="Show provisional listings"
                    onClick={() => setShowProvisional((v) => !v)}
                    className={`flex h-11 shrink-0 items-center gap-2 rounded-full border px-3.5 text-sm font-semibold ${
                      showProvisional
                        ? "border-[var(--border-strong)] bg-[var(--surface)] text-[var(--text)] hover:border-[var(--brown)]"
                        : "border-[var(--accent)] bg-[var(--accent-tint)] text-[var(--accent-deep)]"
                    }`}>
                    <span className="whitespace-nowrap">Provisional</span>
                    <span aria-hidden className="toggle-track" data-on={showProvisional}>
                      <span className="toggle-thumb" />
                    </span>
                  </button>
                  {filtersActive && (
                    <button type="button" onClick={clearFilters}
                      className="inline-flex h-11 shrink-0 items-center justify-center gap-1 rounded-full border border-[var(--accent)] bg-[var(--accent-tint)] px-3.5 text-sm font-bold" style={{ color: "var(--accent-deep)" }}>
                      <X size={15} strokeWidth={3} /> Clear ({activeFilterCount})
                    </button>
                  )}
                </div>
              </div>
              <p className="mt-3 text-[13px] font-medium text-[var(--dim)]" role="status" aria-live="polite" aria-atomic="true">
                Showing <span className="num font-bold text-[var(--text)]">{filtered.length}</span> of <span className="num">{products.length}</span> products
                {filtersActive ? ` · ${activeFilterCount} filter${activeFilterCount === 1 ? "" : "s"} active` : ""}
                {filtersActive && filtered.length > 0 ? " · numbers are each product's overall rank" : ""}
              </p>
              {filtered.length === 0 && (
                <div className="panel mt-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-6 py-10 text-center">
                  <div className="flex justify-center opacity-70"><LogoMark className="h-11 w-11" /></div>
                  <p className="font-serif-d mt-4 text-xl font-semibold">That page of the ledger is blank.</p>
                  <p className="mt-1 text-sm text-[var(--dim)]">Loosen a filter or two, the board is bigger than that.</p>
                  <button type="button" onClick={clearFilters} className="btn-primary mt-5 rounded-full px-5 py-2.5 text-sm font-bold">Clear all filters</button>
                </div>
              )}
              {BANDS.map((b) => {
                const inBand = ranked.filter((p) => bandOf(p) === b.id);
                if (!inBand.length) return null;
                const shown = visibleCount(b.id, inBand.length);
                return (
                  <Reveal key={b.id} className="mt-10">
                    <section aria-label={b.label}>
                      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                        <h3 className="font-serif-d display-serif text-2xl font-semibold">{b.label}</h3>
                        <span className="num text-xs font-bold text-[var(--dim)]">{inBand.length} {inBand.length === 1 ? "product" : "products"}</span>
                        <span className="text-sm italic text-[var(--dim)]" style={{ fontFamily: "var(--font-serif)" }}>{b.blurb}</span>
                      </div>
                      <div className="panel mt-2.5 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
                        {inBand.slice(0, shown).map((p, i) => row(p, i))}
                      </div>
                      {shown < inBand.length && (
                        <div className="mt-3 flex flex-wrap items-center gap-3">
                          <button type="button" onClick={showMore(b.id, inBand.length)}
                            aria-label={`Show more products in ${b.label}`}
                            className="btn-outline inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold">
                            Show more <ArrowRight size={15} strokeWidth={2.6} className="btn-arrow" />
                          </button>
                          <span className="num text-xs font-medium text-[var(--dim)]">Showing {shown} of {inBand.length} in {b.label}</span>
                        </div>
                      )}
                    </section>
                  </Reveal>
                );
              })}
              {unranked.length > 0 && (
                <Reveal className="mt-7 sm:mt-9">
                  <section aria-label="Totals and local-currency revenue">
                    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <h3 className="font-serif-d flex items-center gap-2 text-xl font-semibold tracking-tight sm:text-2xl">
                        <Landmark size={20} style={{ color: "var(--brown)" }} /> Totals &amp; local currency
                      </h3>
                      <span className="num text-xs font-bold text-[var(--dim)]">{unranked.length} products</span>
                    </div>
                    <p className="mt-2 text-sm text-[var(--dim)]">Figures that aren't monthly-comparable, lifetime totals, trailing-12-month revenue, or local-currency amounts (₦, DH, KSh, R, FCFA) we don't convert to USD. Listed, not force-ranked.</p>
                    <div className="panel mt-2.5 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
                      {unranked.slice(0, visibleCount("unranked", unranked.length)).map((p, i) => row(p, i))}
                    </div>
                    {visibleCount("unranked", unranked.length) < unranked.length && (
                      <div className="mt-3 flex flex-wrap items-center gap-3">
                        <button type="button" onClick={showMore("unranked", unranked.length)}
                          aria-label="Show more totals and local-currency products"
                          className="btn-outline inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold">
                          Show more <ArrowRight size={15} strokeWidth={2.6} className="btn-arrow" />
                        </button>
                        <span className="num text-xs font-medium text-[var(--dim)]">Showing {visibleCount("unranked", unranked.length)} of {unranked.length}</span>
                      </div>
                    )}
                  </section>
                </Reveal>
              )}
            </section>
          )}

          {products.length > 0 && (
            <Reveal className="mt-9 sm:mt-11">
              <StatisticsSection products={products} />
            </Reveal>
          )}

          <Reveal className="mt-9 sm:mt-11">
            <section id="methodology" aria-label="How trust labels work" className="scroll-mt-6">
              <h2 className="font-serif-d flex items-center gap-2.5 text-3xl font-semibold tracking-tight sm:text-4xl">
                <ShieldCheck size={26} style={{ color: "var(--accent-deep)" }} /> How to read these numbers
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--dim)]">
                Every figure on Open Books Africa is a date-stamped public claim as researched on 24 Dec 2026, not live data.
                Last updated 24 Dec 2026; each listing shows the date its figure was stated.
                Monthly-equivalent is only derived where the source gives ARR (ARR / 12) and is labelled as such.
                ₦ and DH figures are never converted.
              </p>
              <div className="mt-5 grid gap-x-8 gap-y-5 sm:grid-cols-2">
                {[
                  { title: "Verified", Icon: BadgeCheck, body: "The figure came from a connected payment provider (Stripe, Polar, Paystack, Bachs…) via a public dashboard. Check the last-synced date, a stale sync is still stale." },
                  { title: "Claimed", Icon: Medal, body: "The maker stated the figure themselves, in a post, interview or on their own site." },
                  { title: "Public", Icon: Globe2, body: "A third party, press, a directory, a profile, published the figure. The maker hasn't confirmed it here." },
                  { title: "Provisional", Icon: Sparkles, body: "Stale, undated, conflicting, weakly attributed, or needing maker confirmation. Shown for transparency and clearly marked, but never ranked, and never above a solid listing. Hide them with the toggle above." },
                ].map((c) => (
                  <div key={c.title} className="border-t-2 border-[var(--text)] pt-4">
                    <p className="font-serif-d flex items-center gap-2 text-xl font-semibold">
                      <c.Icon size={19} style={{ color: c.title === "Provisional" ? "var(--amber)" : "var(--accent-deep)" }} /> {c.title}
                    </p>
                    <p className="mt-1.5 text-pretty text-sm leading-relaxed text-[var(--dim)]">{c.body}</p>
                  </div>
                ))}
              </div>
            </section>
          </Reveal>

          <Reveal className="mt-9 sm:mt-11">
            <section id="submit" aria-label="Submit or claim a listing" className="scroll-mt-6 rounded-2xl p-5 sm:p-7"
              style={{ background: "var(--brown-panel)", color: "var(--brown-panel-text)" }}>
              <p className="kicker" style={{ color: "#c9a87c" }}>For makers</p>
              <h2 className="font-serif-d mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
                Building in public? <em className="font-medium">Get on the board.</em>
              </h2>
              <p className="mt-2.5 max-w-xl text-[15px] leading-relaxed" style={{ color: "#d9c8ae" }}>
                Submit your product to Open Books Africa, or claim and update a listing that's already here. Submissions are saved as{" "}
                <strong style={{ color: "var(--brown-panel-text)" }}>pending &amp; unverified</strong> and reviewed before anything joins the Open Books Africa leaderboard.
              </p>
              {notice && <p id="submit-notice" tabIndex={-1} role="status" className="mt-5 rounded-xl border border-white/20 px-4 py-3 text-sm font-bold outline-none">{notice}</p>}
              {!showForm && (
                <div className="mt-6 flex flex-wrap gap-3">
                  <button type="button" onClick={() => openSubmit("submit")} className="btn-primary inline-flex items-center gap-2 rounded-full px-6 py-3 font-bold">
                    Submit your product <ArrowRight size={17} strokeWidth={2.6} className="btn-arrow" />
                  </button>
                  <button type="button" onClick={() => openSubmit("claim")} className="rounded-full border border-white/35 px-6 py-3 font-bold transition hover:bg-white/10">
                    Claim / update a listing
                  </button>
                </div>
              )}
              {showForm && (
                <form onSubmit={onSubmitForm} noValidate aria-busy={submit.isPending} className="modal-pop mt-5 space-y-4 rounded-2xl bg-[var(--surface)] p-4 text-[var(--text)] sm:p-5">
                  <div>
                    <p className="font-serif-d text-xl font-semibold">{formKind === "claim" ? "Claim / update a listing" : "Submit your product"}</p>
                    <p className="mt-1 text-sm text-[var(--dim)]">Fields marked * are required. Takes about a minute; we review before anything is listed.</p>
                  </div>
                  {formKind === "claim" && (
                    <fieldset>
                      <legend className="kicker text-[var(--dim)]">What kind of claim is this?</legend>
                      <div className="mt-3 grid gap-2.5 sm:grid-cols-2" role="radiogroup" aria-label="Claim type">
                        {CLAIM_TYPES.map((c) => {
                          const selected = claimType === c.id;
                          return (
                            <label key={c.id}
                              className="claim-option flex min-h-11 cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition"
                              style={{
                                borderColor: selected ? "var(--accent)" : "var(--border-strong)",
                                background: selected ? "var(--accent-tint)" : "var(--surface)",
                                boxShadow: selected ? "0 0 0 1px var(--accent)" : undefined,
                              }}>
                              <input type="radio" name="claim-type" value={c.id} checked={selected}
                                onChange={() => { setClaimType(c.id); setFieldErrors((errs) => ({ ...errs, proofUrl: "" })); }}
                                aria-label={c.label} className="mt-1 h-4 w-4 shrink-0 accent-[#1e4fd8]" />
                              <span>
                                <span className="block text-sm font-bold leading-5">{c.label}</span>
                                <span className="mt-0.5 block text-xs leading-relaxed text-[var(--dim)]">{c.desc}</span>
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    </fieldset>
                  )}
                  <fieldset className="space-y-4">
                    <legend className="kicker text-[var(--dim)]">The product</legend>
                    <div><label htmlFor="f-name" className={labelCls}>Product name <span aria-hidden>*</span></label>
                      <input {...FIELDS.submitListing.productName} id="f-name" aria-label="Product name" autoComplete="organization" value={form.productName} onChange={set("productName")} onBlur={blurField("productName")} aria-invalid={Boolean(fieldErrors.productName)} aria-describedby={fieldErrors.productName ? "f-name-error" : undefined} className={inputCls} />
                      {fieldErrorEl("productName", "f-name-error")}</div>
                    <div><label htmlFor="f-maker" className={labelCls}>Maker <span aria-hidden>*</span></label>
                      <input {...FIELDS.submitListing.maker} id="f-maker" aria-label="Maker" autoComplete="name" value={form.maker} onChange={set("maker")} onBlur={blurField("maker")} aria-invalid={Boolean(fieldErrors.maker)} aria-describedby={fieldErrors.maker ? "f-maker-error" : undefined} className={inputCls} />
                      {fieldErrorEl("maker", "f-maker-error")}</div>
                    <div className="grid grid-cols-2 gap-3">
                      <div><label htmlFor="f-country" className={labelCls}>Country <span aria-hidden>*</span></label>
                        <input {...FIELDS.submitListing.country} id="f-country" aria-label="Country" autoComplete="country-name" value={form.country} onChange={set("country")} onBlur={blurField("country")} aria-invalid={Boolean(fieldErrors.country)} aria-describedby={fieldErrors.country ? "f-country-error" : undefined} placeholder="Nigeria, Ghana…" className={inputCls} />
                        {fieldErrorEl("country", "f-country-error")}</div>
                      <div><label htmlFor="f-category" className={labelCls}>Category <span aria-hidden>*</span></label>
                        <input {...FIELDS.submitListing.category} id="f-category" aria-label="Category" value={form.category} onChange={set("category")} onBlur={blurField("category")} aria-invalid={Boolean(fieldErrors.category)} aria-describedby={fieldErrors.category ? "f-category-error" : undefined} placeholder="SaaS, dev tool…" className={inputCls} />
                        {fieldErrorEl("category", "f-category-error")}</div>
                    </div>
                    <div><label htmlFor="f-url" className={labelCls}>Product URL</label>
                      <input {...FIELDS.submitListing.productUrl} id="f-url" aria-label="Product URL" type="url" inputMode="url" autoComplete="url" value={form.productUrl} onChange={set("productUrl")} onBlur={blurField("productUrl")} aria-invalid={Boolean(fieldErrors.productUrl)} aria-describedby={fieldErrors.productUrl ? "f-url-error" : undefined} placeholder="https://…" className={inputCls} />
                      {fieldErrorEl("productUrl", "f-url-error")}</div>
                  </fieldset>
                  <fieldset className="space-y-4">
                    <legend className="kicker text-[var(--dim)]">The revenue</legend>
                    <div className="grid grid-cols-2 gap-3">
                      <div><label htmlFor="f-rev" className={labelCls}>Revenue figure <span aria-hidden>*</span></label>
                        <input {...FIELDS.submitListing.revenueFigure} id="f-rev" aria-label="Revenue figure" inputMode="decimal" value={form.revenueFigure} onChange={set("revenueFigure")} onBlur={blurField("revenueFigure")} aria-invalid={Boolean(fieldErrors.revenueFigure)} aria-describedby={fieldErrors.revenueFigure ? "f-rev-error" : "f-rev-help"} placeholder="$1,200 or ₦450,000" className={inputCls} />
                        {fieldErrors.revenueFigure ? fieldErrorEl("revenueFigure", "f-rev-error") : <p id="f-rev-help" className="mt-1.5 text-xs leading-relaxed text-[var(--dim)]">Exactly as you'd state it publicly, currency included.</p>}</div>
                      <div><label htmlFor="f-revtype" className={labelCls}>Revenue type <span aria-hidden>*</span></label>
                        <select id="f-revtype" aria-label="Revenue type" value={form.revenueType} onChange={set("revenueType")} className={inputCls}>
                          <option>MRR</option><option>Revenue last 30 days</option><option>ARR</option><option>Total revenue</option><option>Monthly revenue</option>
                        </select></div>
                    </div>
                    <div><label htmlFor="f-pay" className={labelCls}>Payment provider</label>
                      <input {...FIELDS.submitListing.paymentProvider} id="f-pay" aria-label="Payment provider" value={form.paymentProvider} onChange={set("paymentProvider")} placeholder="Paystack, Flutterwave, Stripe, Polar…" className={inputCls} /></div>
                  </fieldset>
                  <fieldset className="space-y-4">
                    <legend className="kicker text-[var(--dim)]">Proof &amp; contact</legend>
                    <div><label htmlFor="f-proof" className={labelCls}>Source / proof link{formKind === "claim" && (claimType === "verify" || claimType === "update") ? <> <span aria-hidden>*</span></> : null}</label>
                      <input {...FIELDS.submitListing.proofUrl} id="f-proof" aria-label="Source or proof link" type="url" inputMode="url" value={form.proofUrl} onChange={set("proofUrl")} onBlur={blurField("proofUrl")} aria-invalid={Boolean(fieldErrors.proofUrl)} aria-describedby={fieldErrors.proofUrl ? "f-proof-error" : "f-proof-help"} placeholder="Link to your public post or dashboard" className={inputCls} />
                      {fieldErrors.proofUrl ? fieldErrorEl("proofUrl", "f-proof-error") : <p id="f-proof-help" className="mt-1.5 text-xs leading-relaxed text-[var(--dim)]">{formKind === "claim" && (claimType === "verify" || claimType === "update")
                        ? "Required to verify or update a figure: a public post, a shareable payment-dashboard link (Stripe, Paystack, Polar…), or a hosted screenshot showing the number. Never send a password, API key or login details, we will never ask for them. The link is never published without checking with you."
                        : formKind === "claim"
                          ? "Optional, but a link that shows you're the maker, your site, social profile or a public post, speeds things up. Never send a password or API key; we will never ask for them."
                          : "A public post or dashboard showing the figure speeds up review. Never send a password or API key. It's never published without checking with you."}</p>}</div>
                    <div><label htmlFor="f-contact" className={labelCls}>Contact <span aria-hidden>*</span></label>
                      <input {...FIELDS.submitListing.contact} id="f-contact" aria-label="Contact" type="text" inputMode="email" autoComplete="email" value={form.contact} onChange={set("contact")} onBlur={blurField("contact")} aria-invalid={Boolean(fieldErrors.contact)} aria-describedby={fieldErrors.contact ? "f-contact-error" : "f-contact-help"} placeholder="Email or @handle" className={inputCls} />
                      {fieldErrors.contact ? fieldErrorEl("contact", "f-contact-error") : <p id="f-contact-help" className="mt-1.5 text-xs leading-relaxed text-[var(--dim)]">Only used to review your submission, never shown on the leaderboard.</p>}</div>
                  </fieldset>
                  <div className="rounded-xl border border-[var(--border)] bg-[var(--surface2)] p-4">
                    <p className="kicker text-[var(--dim)]">What happens next</p>
                    <ol className="mt-2.5 list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-[var(--dim)]">
                      <li><strong className="text-[var(--text)]">Pending review.</strong> Nothing changes on the public board yet, your {formKind === "claim" ? "claim" : "submission"} is saved as pending &amp; unverified.</li>
                      <li><strong className="text-[var(--text)]">We check and reach out.</strong> We review your proof and contact you at the email/handle above if anything's unclear. Contact and proof links are never published.</li>
                      <li>{formKind === "claim"
                        ? claimType === "remove"
                          ? <><strong className="text-[var(--text)]">Approved removals come down.</strong> Once we've confirmed it's really you, the listing is removed from the board.</>
                          : claimType === "correct"
                            ? <><strong className="text-[var(--text)]">Details get fixed.</strong> Approved corrections update the listing and its page.</>
                            : <><strong className="text-[var(--text)]">Page + badge unlock.</strong> Approved claims update the figure and date; proof from a payment provider earns the Verified trust label, and your maker badge updates with it.</>
                        : <><strong className="text-[var(--text)]">You join the board.</strong> Approved products get their own page, rank and maker badge.</>}</li>
                    </ol>
                  </div>
                  {formError && <p role="alert" className="field-error text-sm font-bold">{formError}</p>}
                  {submitFallback && (
                    <div role="alert" className="rounded-xl border border-[var(--border-strong)] bg-[var(--amber-tint)] p-4">
                      <p className="text-sm font-bold text-[var(--text)]">Send it another way, nothing has been saved yet.</p>
                      <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">
                        Open a prefilled email with your {formKind === "claim" ? "claim" : "submission"}, or copy the text and send it to the Open Books Africa team however you reach them. Your form entries stay filled in above.
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2.5">
                        <a className="btn-primary inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold"
                          href={`mailto:?subject=${encodeURIComponent(formKind === "claim" ? `Open Books Africa claim: ${form.productName}` : `Open Books Africa submission: ${form.productName}`)}&body=${encodeURIComponent(submitFallback)}`}>
                          Open prefilled email
                        </a>
                        <button type="button" className="btn-outline inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold"
                          aria-label="Copy your submission text"
                          onClick={async () => { await copyText(submitFallback); setFallbackCopied(true); window.setTimeout(() => setFallbackCopied(false), 3200); }}>
                          <Copy size={15} strokeWidth={2.6} /> {fallbackCopied ? "Copied" : "Copy my submission"}
                        </button>
                      </div>
                      <pre className="mt-3 max-h-44 overflow-auto whitespace-pre-wrap break-words rounded-lg bg-[var(--surface)] p-3 text-xs leading-relaxed text-[var(--dim)]">{submitFallback}</pre>
                    </div>
                  )}
                  <div className="flex flex-wrap gap-3 pt-1">
                    <button type="submit" disabled={submit.isPending} className="btn-primary min-h-11 rounded-full px-6 py-3 font-bold disabled:opacity-50">{submit.isPending ? "Sending for review…" : "Send for review"}</button>
                    <button type="button" onClick={() => setShowForm(false)} className="btn-outline min-h-11 rounded-full px-6 py-3 font-bold">Cancel</button>
                  </div>
                </form>
              )}
              {submissions.length > 0 && (
                <div className="mt-7">
                  <h3 className="font-serif-d text-lg font-semibold">Pending review ({submissions.length})</h3>
                  <ul className="mt-3 space-y-2">
                    {submissions.map((s) => (
                      <li key={s.id} className="rounded-xl border border-white/15 px-4 py-3 text-sm">
                        <strong>{s.productName}</strong> <span style={{ color: "#d9c8ae" }}>· {s.maker} · {s.country}</span>{" "}
                        <span className="font-mono-num font-semibold">{s.revenueFigure}</span>{" "}
                        <span style={{ color: "#d9c8ae" }}>({s.revenueType})</span>
                        <span className="mt-0.5 block text-xs font-medium" style={{ color: "#c9a87c" }}>{s.kind === "claim" ? `Claim, ${claimTypeLabel(s.claimType)}` : "New submission"} · pending &amp; unverified · {new Date(s.createdAt).toLocaleDateString()}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          </Reveal>

          <footer className="mt-10 border-t border-[var(--border)] pb-8 pt-5 text-center">
            <div className="flex justify-center"><Brand /></div>
            <p className="font-serif-d mt-3 text-lg font-semibold">{TAGLINE}</p>
            <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-[var(--dim)]">
              Every figure is a date-stamped public claim linked to its source. Spot a number that's moved? Claim the listing and update it.
            </p>
            <nav aria-label="Footer" className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm font-bold">
              <a href="#leaderboard" className="inline-flex min-h-11 items-center hover:underline" style={{ color: "var(--accent-deep)" }}>Leaderboard</a>
              <a href="#statistics" className="inline-flex min-h-11 items-center hover:underline" style={{ color: "var(--accent-deep)" }}>Statistics</a>
              <a href="#methodology" className="inline-flex min-h-11 items-center hover:underline" style={{ color: "var(--accent-deep)" }}>How to read these numbers</a>
              <a href="#submit" className="inline-flex min-h-11 items-center hover:underline" style={{ color: "var(--accent-deep)" }}>Submit / claim</a>
            </nav>
            <p className="mt-3 text-xs text-[var(--dim)]">Last updated 24 Dec 2026 · Figures are public claims, not live data.</p>
          </footer>
        </main>
      </div>

    </div>
  );
}

/* ---------- Dedicated product page (?product=<slug>) ---------- */
type NavClick = (e: { preventDefault: () => void }) => void;

function ProductPage(props: {
  product?: Product; slug: string; rank?: number;
  related: Product[]; prev?: Product; next?: Product;
  rankOf: Map<number, number>;
  loading: boolean; error: boolean; onRetry: () => void;
  theme: "light" | "dark"; onToggleTheme: () => void;
  goProduct: (p: Product, anchor?: string) => NavClick;
  goHome: (opts?: { anchor?: string; country?: string; category?: string }) => NavClick;
  onClaim?: () => void; onSubmit: () => void;
}) {
  const { product: p, rank, related, prev, next, goProduct, goHome } = props;
  const [copied, setCopied] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  // Move focus to the page heading on navigation so keyboard / screen-reader
  // users start at the top of the new page, not wherever focus was left.
  useEffect(() => {
    if (!props.loading) headingRef.current?.focus({ preventScroll: true });
  }, [props.slug, props.loading, Boolean(p)]);
  // #badge deep link (e.g. "See a badge" on the homepage): scroll to the
  // badge section once the product has loaded.
  useEffect(() => {
    if (props.loading || !p || window.location.hash !== "#badge") return;
    const t = window.setTimeout(() => {
      document.getElementById("badge")?.scrollIntoView({
        behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start",
      });
    }, 120);
    return () => window.clearTimeout(t);
  }, [props.slug, props.loading, Boolean(p)]);

  const shell = (children: ReactNode) => (
    <div className="hero-wash min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <SkipLink />
      <ScrollChrome />
      <SafeAreaTopScrim backgroundColor={props.theme === "dark" ? "#251a10" : "#faf7f1"} />
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <header className="pt-4">
          <div className="flex items-center justify-between gap-3 pb-3">
            <a href="?" onClick={goHome({})} aria-label="Open Books Africa, home" className="brand-link inline-flex min-h-11 items-center">
              <Brand />
            </a>
            <div className="flex shrink-0 items-center gap-2">
              <button type="button" onClick={props.onToggleTheme}
                aria-label={props.theme === "light" ? "Switch to dark theme" : "Switch to light theme"}
                className="btn-outline flex h-11 w-11 items-center justify-center rounded-full">
                {props.theme === "light" ? <Moon size={17} /> : <Sun size={17} />}
              </button>
              <button type="button" onClick={props.onSubmit} className="btn-outline inline-flex h-11 items-center gap-1 whitespace-nowrap rounded-full px-4 text-sm font-bold">
                Submit<span className="hidden sm:inline"> your product</span>
              </button>
            </div>
          </div>
          <div className="rule-double" />
        </header>
        <main id="main" tabIndex={-1} className="page-in pb-4 outline-none">{children}</main>
        <footer className="mt-10 border-t border-[var(--border)] pb-8 pt-5 text-center">
          <div className="flex justify-center"><Brand /></div>
            <p className="font-serif-d mt-3 text-lg font-semibold">{TAGLINE}</p>
          <nav aria-label="Footer" className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm font-bold">
            <a href="?#leaderboard" onClick={goHome({ anchor: "leaderboard" })} className="inline-flex min-h-11 items-center hover:underline" style={{ color: "var(--accent-deep)" }}>Leaderboard</a>
            <a href="?#statistics" onClick={goHome({ anchor: "statistics" })} className="inline-flex min-h-11 items-center hover:underline" style={{ color: "var(--accent-deep)" }}>Statistics</a>
            <a href="?#methodology" onClick={goHome({ anchor: "methodology" })} className="inline-flex min-h-11 items-center hover:underline" style={{ color: "var(--accent-deep)" }}>How to read these numbers</a>
            <a href="?#submit" onClick={goHome({ anchor: "submit" })} className="inline-flex min-h-11 items-center hover:underline" style={{ color: "var(--accent-deep)" }}>Submit / claim</a>
          </nav>
          <p className="mt-3 text-xs text-[var(--dim)]">Last updated 24 Dec 2026 · Figures are public claims, not live data.</p>
        </footer>
      </div>
    </div>
  );

  if (props.loading) {
    return shell(
      <div aria-label="Loading product page" className="pt-10">
        <div className="skeleton h-5 w-44 rounded-full" />
        <div className="mt-8 flex items-center gap-5">
          <div className="skeleton h-24 w-24 rounded-3xl" />
          <div className="flex-1"><div className="skeleton h-10 w-2/3 rounded-xl" /><div className="skeleton mt-3 h-5 w-1/2 rounded-full" /></div>
        </div>
        <div className="skeleton mt-8 h-44 rounded-[10px]" />
      </div>,
    );
  }
  if (props.error) {
    return shell(
      <div className="py-16 text-center">
        <h1 ref={headingRef} tabIndex={-1} className="font-serif-d text-3xl font-semibold tracking-tight outline-none">Couldn't load this product.</h1>
        <p className="mt-2 text-sm text-[var(--dim)]">Something went wrong fetching Open Books Africa.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          <button type="button" onClick={props.onRetry} className="btn-primary rounded-full px-5 py-2.5 font-bold">Try again</button>
          <a href="?#leaderboard" onClick={goHome({ anchor: "leaderboard" })} className="btn-outline inline-flex items-center rounded-full px-5 py-2.5 font-bold">Back to leaderboard</a>
        </div>
      </div>,
    );
  }
  if (!p) {
    return shell(
      <div className="py-16 text-center">
        <p className="kicker text-[var(--dim)]">404 · Product not found</p>
        <h1 ref={headingRef} tabIndex={-1} className="font-serif-d mt-3 break-words text-4xl font-semibold tracking-tight outline-none [overflow-wrap:anywhere]">No product at “{props.slug}”.</h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[var(--dim)]">
          It may have been renamed, or the link has a typo. The full board is one tap away.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          <a href="?#leaderboard" onClick={goHome({ anchor: "leaderboard" })} className="btn-primary inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-bold">
            Back to leaderboard <ArrowRight size={16} strokeWidth={2.6} className="btn-arrow" />
          </a>
          <button type="button" onClick={props.onSubmit} className="btn-outline rounded-full px-5 py-2.5 font-bold">Submit your product</button>
        </div>
      </div>,
    );
  }

  const flag = FLAGS[baseCountry(p.country)];
  const shareText = rank != null
    ? `${p.name}, ${p.revenueFigure} ${shortType(p)}, ranked #${rank} on Open Books Africa: ${productUrl(p)}`
    : `${p.name}, ${p.revenueFigure} ${shortType(p)} listed on Open Books Africa: ${productUrl(p)}`;
  const copyLink = async () => {
    const path = productUrl(p);
    try {
      await navigator.clipboard.writeText(path);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = path; document.body.appendChild(ta);
      ta.select(); document.execCommand("copy"); ta.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2600);
  };
  const shareBtn = "btn-outline inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold";

  return shell(
    <>
      <nav aria-label="Breadcrumb" className="pt-3">
        <ol className="flex flex-wrap items-center gap-1.5 text-sm font-semibold text-[var(--dim)]">
          <li>
            <a href="?#leaderboard" onClick={goHome({ anchor: "leaderboard" })} className="inline-flex min-h-11 items-center hover:underline" style={{ color: "var(--accent-deep)" }}>
              Leaderboard
            </a>
          </li>
          <li aria-hidden><ChevronRight size={14} /></li>
          <li aria-current="page" className="min-w-0 break-words text-[var(--text)] [overflow-wrap:anywhere]">{p.name}</li>
        </ol>
      </nav>

      <section aria-label={`${p.name} overview`} className="pt-4">
        <div className="flex items-start gap-4 sm:gap-5">
          <ProductLogo name={p.name} size="lg" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              {rank != null ? (
                <span className="inline-flex items-center rounded-full px-2.5 py-1 text-xs font-bold leading-4" style={{ color: "var(--accent-deep)", background: "var(--accent-tint)" }}>
                  #{rank} overall
                </span>
              ) : p.status === "provisional" ? (
                <span className="inline-flex items-center rounded-full border border-dashed px-2.5 py-1 text-xs font-bold leading-4" style={{ color: "var(--amber)", borderColor: "var(--amber)", background: "var(--amber-tint)" }}>
                  Provisional, not ranked
                </span>
              ) : (
                <span className="inline-flex items-center rounded-full border border-[var(--border)] px-2.5 py-1 text-xs font-semibold leading-4 text-[var(--dim)]">
                  Not monthly-ranked
                </span>
              )}
              <span className="inline-flex items-center rounded-full border border-[var(--border-strong)] px-2.5 py-1 text-xs font-bold leading-4" style={{ color: "var(--brown)" }}>
                {bandLabel(p)}
              </span>
              <TrustBadge p={p} />
              {isDiaspora(p.country) && (
                <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] px-2.5 py-1 text-xs font-semibold leading-4 text-[var(--dim)]">
                  <Globe2 size={11} /> African diaspora
                </span>
              )}
            </div>
            <h1 ref={headingRef} tabIndex={-1} className="font-serif-d display-serif mt-2.5 text-balance break-words text-4xl font-semibold leading-[1.04] outline-none [overflow-wrap:anywhere] sm:text-5xl">{p.name}</h1>
            <p className="mt-2 text-[15px] leading-relaxed text-[var(--dim)]">
              by <span className="font-bold text-[var(--text)]">{p.maker}</span>
              <span className="block sm:inline"><span className="hidden sm:inline">{" · "}</span>
              <a href={`?country=${encodeURIComponent(baseCountry(p.country))}#leaderboard`}
                onClick={goHome({ anchor: "leaderboard", country: baseCountry(p.country) })}
                className="inline-block py-1 font-semibold underline decoration-[var(--border-strong)] underline-offset-4 hover:decoration-current" style={{ color: "var(--accent-deep)" }}
                aria-label={`See all products from ${baseCountry(p.country)}`}>
                {flag ? `${flag} ` : ""}{p.country}
              </a>
              {" · "}
              <a href={`?category=${encodeURIComponent(p.category)}#leaderboard`}
                onClick={goHome({ anchor: "leaderboard", category: p.category })}
                className="inline-block py-1 font-semibold underline decoration-[var(--border-strong)] underline-offset-4 hover:decoration-current" style={{ color: "var(--accent-deep)" }}
                aria-label={`See all products in ${p.category}`}>
                {p.category}
              </a>
              </span>
            </p>
          </div>
        </div>
        <p className="mt-4 max-w-2xl text-pretty text-base leading-relaxed text-[var(--dim)]">{p.description}.</p>
        <div className="mt-4 flex flex-wrap gap-2.5">
          {p.productUrl && (
            <a href={p.productUrl} target="_blank" rel="noreferrer" className="btn-primary inline-flex min-h-11 max-w-full items-center gap-1.5 rounded-full px-5 py-2.5 text-center font-bold [overflow-wrap:anywhere]">
              Visit {p.name} <ArrowUpRight size={16} strokeWidth={2.8} />
            </a>
          )}
          <a href={p.sourceUrl} target="_blank" rel="noreferrer" className="btn-outline inline-flex min-h-11 items-center gap-1.5 rounded-full px-5 py-2.5 font-bold">
            Figure source <ArrowUpRight size={16} strokeWidth={2.8} />
          </a>
          {props.onClaim && (
            <button type="button" onClick={props.onClaim} className="btn-outline min-h-11 rounded-full px-5 py-2.5 font-bold">
              Claim this listing
            </button>
          )}
        </div>
      </section>

      <Reveal className="mt-7 sm:mt-9">
        <section aria-label={`${p.name} revenue`} className="panel rounded-[10px] border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8">
          <p className="kicker text-[var(--dim)]">Revenue, in public</p>
          <div className="mt-3 flex flex-wrap items-end gap-x-4 gap-y-2">
            <span className="font-serif-d display-serif ledger-figure min-w-0 break-words text-5xl font-semibold leading-none sm:text-6xl">{p.revenueFigure}</span>
            <span className="pb-1.5 text-base font-medium text-[var(--dim)]">{p.currency}</span>
          </div>
          <p className="mt-3 text-base font-medium">
            {p.revenueType} <span className="text-[var(--dim)]">· stated {p.dateStated}</span>
          </p>
          {p.monthlyEquivUsd != null && (
            <p className="mt-1.5 font-bold" style={{ color: "var(--accent-deep)" }}>
              ≈ {money(p.monthlyEquivUsd)}/mo monthly-equivalent{p.revenueType.includes("ARR") ? " (ARR / 12, derived)" : ""}
              {rank != null ? ` · ranked #${rank} overall` : ""}
            </p>
          )}
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <TrustBadge p={p} />
            {p.status === "provisional" && <ProvisionalBadge />}
          </div>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--dim)]">
            {TRUST_EXPLAINER[p.trustLabel]}
            {p.status === "provisional" && p.trustLabel !== "Provisional" ? " This listing is provisional, stale, undated, conflicting, or awaiting maker confirmation, so it isn't ranked." : ""}
            {" "}Figures are date-stamped public claims, not live data.
          </p>
          <a href={p.sourceUrl} target="_blank" rel="noreferrer"
            className="mt-2 inline-flex min-h-11 items-center gap-1 text-sm font-bold underline underline-offset-4" style={{ color: "var(--accent-deep)" }}>
            Read the figure source <ArrowUpRight size={15} strokeWidth={2.8} />
          </a>
        </section>
      </Reveal>

      <Reveal className="mt-8 sm:mt-10">
        <BadgeSection p={p} rank={rank} onClaim={props.onClaim} />
      </Reveal>

      <Reveal className="mt-8 sm:mt-10">
        <section aria-label={`About ${p.name}`}>
          <h2 className="font-serif-d break-words text-[1.65rem] font-semibold leading-tight tracking-tight [overflow-wrap:anywhere] sm:text-[2rem]">About {p.name}</h2>
          <dl className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-x-10 sm:grid-cols-2">
            {([
              ["Maker", p.maker],
              ["Country", `${flag ? flag + " " : ""}${p.country}${isDiaspora(p.country) ? " · African diaspora" : ""}`],
              ["Category", p.category],
              ["Team", p.team], ["Payment provider", p.paymentProvider],
              ["Contact", p.contact], ["Note", p.notes],
            ] as [string, string][]).filter(([, v]) => v && v !== "Unknown").map(([k, v]) => (
              <div key={k} className="flex min-w-0 gap-3 border-b border-[var(--border)] py-2.5 text-sm">
                <dt className="w-32 shrink-0 font-bold text-[var(--dim)]">{k}</dt>
                <dd className="min-w-0 break-words font-medium [overflow-wrap:anywhere]">{v}</dd>
              </div>
            ))}
          </dl>
        </section>
      </Reveal>

      <Reveal className="mt-8 sm:mt-10">
        <section aria-label={`Share ${p.name}`}>
          <h2 className="font-serif-d flex items-center gap-2.5 text-[1.65rem] font-semibold leading-tight tracking-tight sm:text-[2rem]">
            <Share2 size={24} style={{ color: "var(--accent-deep)" }} /> Share this page
          </h2>
          <p className="mt-2 max-w-xl break-words text-sm leading-relaxed text-[var(--dim)] [overflow-wrap:anywhere]">“{shareText}”</p>
          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <button type="button" onClick={copyLink} className={shareBtn} aria-label={`Copy link to ${p.name} page`}>
              {copied ? <Check size={15} strokeWidth={3} /> : <Link2 size={15} strokeWidth={2.6} />}
              {copied ? "Link copied" : "Copy link"}
            </button>
            <a className={shareBtn} target="_blank" rel="noreferrer"
              href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`}
              aria-label={`Share ${p.name} on X`}>Share on X</a>
            <a className={shareBtn} target="_blank" rel="noreferrer"
              href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
              aria-label={`Share ${p.name} on WhatsApp`}>WhatsApp</a>
            <a className={shareBtn} target="_blank" rel="noreferrer"
              href={`https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(shareText)}`}
              aria-label={`Share ${p.name} on LinkedIn`}>LinkedIn</a>
          </div>
          <p aria-live="polite" className="sr-only">{copied ? `Link copied: ${productUrl(p)}` : ""}</p>
          <p className="mt-3 break-words text-xs leading-relaxed text-[var(--dim)] [overflow-wrap:anywhere]">
            Copy link copies the full public address of this page ({productUrl(p)}).
          </p>
        </section>
      </Reveal>

      {related.length > 0 && (
        <Reveal className="mt-8 sm:mt-10">
          <section aria-label="Related products">
            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <h2 className="font-serif-d text-[1.65rem] font-semibold leading-tight tracking-tight sm:text-[2rem]">Related products</h2>
              <p className="text-sm text-[var(--dim)]">More from {baseCountry(p.country)} and {p.category}.</p>
            </div>
            <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
              {related.map((r, ri) => {
                const rRank = props.rankOf.get(r.id);
                const rFlag = FLAGS[baseCountry(r.country)];
                return (
                  <Reveal key={r.id} delay={ri * 80} className="h-full">
                  <a href={productPath(r)} onClick={goProduct(r)} data-product-slug={slugify(r.name)}
                    aria-label={`View ${r.name} revenue page${rRank != null ? `, ranked number ${rRank} overall` : ""}`}
                    className="podium-card flex h-full items-start gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3.5 text-left">
                    <ProductLogo name={r.name} />
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="font-bold leading-6 tracking-tight">{r.name}</span>
                        {rRank != null && <span className="rank-num font-serif-d text-base font-semibold leading-none">#{rRank}</span>}
                        <TrustBadge p={r} />
                        {r.status === "provisional" && <ProvisionalBadge />}
                      </span>
                      <span className="mt-0.5 line-clamp-2 text-sm leading-5 text-[var(--dim)]" title={r.description}>{r.description}</span>
                      <span className="mt-1 block text-xs font-medium leading-4 text-[var(--dim)]">
                        {r.maker} · {rFlag ? `${rFlag} ` : ""}{r.country} · {r.category}
                      </span>
                    </span>
                    <span className="min-w-0 max-w-[40%] shrink text-right">
                      <span className="font-mono-num block break-words text-[15px] font-semibold leading-6">{r.revenueFigure}</span>
                      <span className="block text-xs leading-4 text-[var(--dim)]">{shortType(r)}</span>
                    </span>
                  </a>
                  </Reveal>
                );
              })}
            </div>
          </section>
        </Reveal>
      )}

      <nav aria-label="Rank navigation" className="mt-8 grid grid-cols-2 gap-2.5 sm:mt-10">
        {prev ? (
          <a href={productPath(prev)} onClick={goProduct(prev)} data-product-slug={slugify(prev.name)}
            aria-label={`Previous: ${prev.name}${props.rankOf.get(prev.id) != null ? `, ranked number ${props.rankOf.get(prev.id)}` : ""}`}
            className="podium-card rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3.5 text-left">
            <span className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wide text-[var(--dim)] sm:text-xs">
              <ArrowLeft size={13} strokeWidth={2.8} className="nav-arrow-l" /> {props.rankOf.get(prev.id) != null ? `#${props.rankOf.get(prev.id)} · Higher ranked` : "Previous listing"}
            </span>
            <span className="mt-2 flex items-center gap-2.5">
              <ProductLogo name={prev.name} />
              <span className="min-w-0">
                <span className="block break-words font-bold leading-5">{prev.name}</span>
                <span className="font-mono-num block break-words text-sm font-semibold text-[var(--dim)]">{prev.revenueFigure} {shortType(prev)}</span>
              </span>
            </span>
          </a>
        ) : <span aria-hidden />}
        {next && (
          <a href={productPath(next)} onClick={goProduct(next)} data-product-slug={slugify(next.name)}
            aria-label={`Next: ${next.name}${props.rankOf.get(next.id) != null ? `, ranked number ${props.rankOf.get(next.id)}` : ""}`}
            className="podium-card rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3.5 text-right">
            <span className="flex items-center justify-end gap-1 text-[11px] font-bold uppercase tracking-wide text-[var(--dim)] sm:text-xs">
              {props.rankOf.get(next.id) != null ? `#${props.rankOf.get(next.id)} · Next ranked` : "Next listing"} <ArrowRight size={13} strokeWidth={2.8} className="nav-arrow-r" />
            </span>
            <span className="mt-2 flex items-center justify-end gap-2.5">
              <span className="min-w-0">
                <span className="block break-words font-bold leading-5">{next.name}</span>
                <span className="font-mono-num block break-words text-sm font-semibold text-[var(--dim)]">{next.revenueFigure} {shortType(next)}</span>
              </span>
              <ProductLogo name={next.name} />
            </span>
          </a>
        )}
      </nav>
    </>,
  );
}
