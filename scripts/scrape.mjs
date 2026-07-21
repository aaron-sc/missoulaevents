// Crawls missoulaevents.net in its entirety: paginated listings -> unique event
// instances -> full event detail pages. Writes structured JSON to scripts/data/events.json.
//
// Usage: node scripts/scrape.mjs
import * as cheerio from "cheerio";
import { writeFile, mkdir } from "node:fs/promises";
import path from "node:path";

const BASE = "https://www.missoulaevents.net";
const UA = "Mozilla/5.0 (compatible; MissoulaEventsArchive/1.0; +local-research-project)";
const OUT_DIR = path.join(process.cwd(), "scripts", "data");
const CONCURRENCY = 8;
const REQUEST_DELAY_MS = 80;

const CATEGORY_SLUGS = [
  "music",
  "the-arts",
  "food-bev",
  "sports-rec",
  "education",
  "government",
  "business",
  "special-events",
];

function todayMMDDYYYY() {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${mm}-${dd}-${yyyy}`;
}

function slugify(str) {
  return (str || "")
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80) || "item";
}

async function fetchHtml(url) {
  const res = await fetch(url, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.text();
}

async function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

// ---- Phase 1: collect every unique (date, slug) event listing across all pages ----
async function collectEventLinks() {
  const startDate = todayMMDDYYYY();
  const seen = new Map(); // key `${date}/${slug}` -> { date, slug }
  let prevKey = "";
  for (let page = 1; page <= 200; page++) {
    const url =
      page === 1
        ? `${BASE}/`
        : `${BASE}/view/next/page/${page}/DayChange/Forward/LastDate/${startDate}/`;
    let html;
    try {
      html = await fetchHtml(url);
    } catch (e) {
      console.log(`listing page ${page}: fetch failed (${e.message}), stopping`);
      break;
    }
    const matches = [
      ...html.matchAll(
        /href="(?:https:\/\/www\.missoulaevents\.net\/)?(\d{2}\/\d{2}\/\d{4})\/([a-z0-9\-]+)\/"/gi
      ),
    ];
    const pageKeys = new Set(matches.map((m) => `${m[1]}/${m[2]}`));
    let newCount = 0;
    for (const m of matches) {
      const key = `${m[1]}/${m[2]}`;
      if (!seen.has(key)) {
        seen.set(key, { date: m[1], slug: m[2] });
        newCount++;
      }
    }
    const pageKey = [...pageKeys].sort().join(",");
    console.log(`listing page ${page}: ${pageKeys.size} links, ${newCount} new, total ${seen.size}`);
    if (pageKeys.size === 0 || pageKey === prevKey) {
      console.log(`stopping at page ${page} (no new content)`);
      break;
    }
    prevKey = pageKey;
    await sleep(REQUEST_DELAY_MS);
  }
  return [...seen.values()];
}

// ---- Phase 2: fetch & parse every event detail page ----
function textOf($, el) {
  return $(el).text().replace(/\s+/g, " ").trim();
}

function parseEventHtml(html, url) {
  const $ = cheerio.load(html);

  const canonical = $('link[rel="canonical"]').attr("href") || url;
  const dateMatch = canonical.match(/(\d{2})\/(\d{2})\/(\d{4})/);
  const isoDate = dateMatch ? `${dateMatch[3]}-${dateMatch[1]}-${dateMatch[2]}` : null;

  const titleTag = $("title").text();
  let title = titleTag.split(" | ")[0];
  title = title.replace(/\s+\d{2}\/\d{2}\/\d{4}.*$/, "").trim();
  if (!title) title = $('meta[property="og:title"]').attr("content") || "Untitled Event";

  const image =
    $(".event-detail-img-link").parent().find("img").attr("src") ||
    $('meta[property="og:image"]').attr("content") ||
    null;

  const catLine = textOf($, $(".event-info-detail").contents().first().parent()).split("\n")[0];
  const catRaw = textOf($, $(".event-info-detail"));
  const catMatch = catRaw.match(/^([A-Za-z &]+?)\s*::\s*([A-Za-z0-9 &\-\/]+)/);
  const categoryName = catMatch ? catMatch[1].trim() : null;
  const subCategory = catMatch ? catMatch[2].split(/\s{2,}|\n/)[0].trim() : null;

  const infoText = textOf($, $(".event-info-detail .info"));
  const timeMatch = infoText.match(/\b(\d{1,2}:\d{2}\s?[AP]M)\b/i);
  const allDay = /\bAll\s?Day\b/i.test(infoText);
  const startTime = timeMatch ? timeMatch[1].replace(/\s+/, " ").toUpperCase() : null;

  let description = $(".event-detail-description").clone();
  description.find(".ticket-button").parent("a").remove();
  description.find("script").remove();
  description.find("br").replaceWith("\n");
  let descText = description
    .text()
    .replace(/\[email\s*protected\]/gi, "")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{2,}/g, "\n\n")
    .trim();

  const ticketUrl =
    $(".ticket-button").closest("a").attr("href") ||
    $('a:contains("Register Now")').attr("href") ||
    null;

  const venueBlockText = textOf($, $(".event-venue"));
  const venueName = venueBlockText.replace(/^Venue:\s*/i, "").split(/Visit Website|Visit Venue Page/)[0].trim() || null;
  const venueWebsite = $(".venue-page-link a").attr("href") || null;

  const addressBlockText = textOf($, $(".event-address"));
  let address =
    addressBlockText
      .replace(/^Address:\s*/i, "")
      .split("Get Directions")[0]
      .trim() || null;
  if (address) {
    // Source often repeats "City, ST ZIP" twice back-to-back; collapse the duplicate.
    address = address.replace(
      /^(.*,\s*[A-Za-z .]+,\s*[A-Z]{2}\s*\d{5})\s+[A-Za-z .]+,\s*[A-Z]{2}\s*\d{5}$/,
      "$1"
    );
  }

  const phoneBlockText = textOf($, $(".event-phone"));
  const phone = phoneBlockText.replace(/^Phone:\s*/i, "").trim() || null;

  const ageBlockText = textOf($, $(".event-age"));
  const ageGroup = ageBlockText.replace(/^Age Group:\s*/i, "").trim() || null;

  const websiteUrl = $(".event-link-container a").first().attr("href") || null;

  const tags = [];
  $(".event-tag a").each((_, el) => {
    const href = $(el).attr("href") || "";
    const m = href.match(/\/tag\/([^/]+)/);
    if (m) tags.push(m[1]);
  });

  return {
    sourceUrl: canonical,
    title,
    isoDate,
    startTime,
    allDay,
    description: descText || null,
    image,
    ticketUrl,
    venueName,
    venueWebsite,
    address,
    phone,
    ageGroup,
    websiteUrl,
    categoryName,
    subCategory,
    tags,
  };
}

function mapCategorySlug(name) {
  if (!name) return null;
  const n = name.toLowerCase();
  if (n.includes("music")) return "music";
  if (n.includes("art")) return "the-arts";
  if (n.includes("food") || n.includes("bev")) return "food-bev";
  if (n.includes("sport") || n.includes("rec")) return "sports-rec";
  if (n.includes("educat")) return "education";
  if (n.includes("govern")) return "government";
  if (n.includes("business")) return "business";
  if (n.includes("special")) return "special-events";
  return null;
}

async function runPool(items, worker, concurrency) {
  const results = new Array(items.length);
  let idx = 0;
  async function next() {
    while (idx < items.length) {
      const current = idx++;
      try {
        results[current] = await worker(items[current], current);
      } catch (e) {
        results[current] = { error: e.message, item: items[current] };
      }
      await sleep(REQUEST_DELAY_MS);
    }
  }
  await Promise.all(Array.from({ length: concurrency }, next));
  return results;
}

async function main() {
  console.log("=== Phase 1: collecting event listing links across all pages ===");
  const links = await collectEventLinks();
  console.log(`Collected ${links.length} unique event instances.\n`);

  console.log("=== Phase 2: fetching & parsing each event detail page ===");
  let done = 0;
  const events = await runPool(
    links,
    async (link) => {
      const url = `${BASE}/${link.date}/${link.slug}/`;
      const html = await fetchHtml(url);
      const parsed = parseEventHtml(html, url);
      done++;
      if (done % 100 === 0) console.log(`  ...${done}/${links.length} events parsed`);
      const categorySlug = mapCategorySlug(parsed.categoryName);
      const dateSlugId = `${link.date.replace(/\//g, "-")}-${link.slug}`;
      return { id: dateSlugId, ...parsed, categorySlug };
    },
    CONCURRENCY
  );

  const errors = events.filter((e) => e.error);
  const ok = events.filter((e) => !e.error);
  console.log(`\nDone. ${ok.length} events parsed successfully, ${errors.length} failed.`);
  if (errors.length) {
    console.log("Sample errors:", errors.slice(0, 5));
  }

  await mkdir(OUT_DIR, { recursive: true });
  await writeFile(
    path.join(OUT_DIR, "events.json"),
    JSON.stringify(ok, null, 2),
    "utf-8"
  );
  await writeFile(
    path.join(OUT_DIR, "categories.json"),
    JSON.stringify(
      CATEGORY_SLUGS.map((slug) => ({
        slug,
        name: slug
          .split("-")
          .map((w) => (w === "bev" ? "Bev" : w[0].toUpperCase() + w.slice(1)))
          .join(" ")
          .replace("The Arts", "The Arts")
          .replace("Food Bev", "Food & Bev"),
      })),
      null,
      2
    ),
    "utf-8"
  );
  console.log(`Wrote ${ok.length} events to scripts/data/events.json`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
