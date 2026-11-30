// RSS 2.0 feed of the Writing section: listed posts only, so a pre-release (`listed: false` in
// posts.js) stays out until release day. Served at /writing/rss.xml and generated at build time.
import { SITE } from "../../../lib/site.js";
import { LISTED_POSTS } from "../posts.js";

export const dynamic = "force-static";

const FEED_URL = `${SITE.url}/writing/rss.xml`;

function escape(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

// Noon UTC on the publication date, as an RFC 822 date.
const rfc822 = (date) => new Date(`${date}T12:00:00Z`).toUTCString();

export function GET() {
  const items = LISTED_POSTS.map((p) => {
    const url = `${SITE.url}/writing/${p.slug}`;
    return `    <item>
      <title>${escape(p.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${rfc822(p.date)}</pubDate>
      <description>${escape(p.dek)}</description>
    </item>`;
  }).join("\n");
  const latest = LISTED_POSTS[0]?.date;
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escape(`${SITE.name} · Writing`)}</title>
    <link>${SITE.url}/writing</link>
    <atom:link href="${FEED_URL}" rel="self" type="application/rss+xml"/>
    <description>Notes from the workshop: how the tools, toys and open-source libraries get built.</description>
    <language>en</language>
${latest ? `    <lastBuildDate>${rfc822(latest)}</lastBuildDate>\n` : ""}${items}
  </channel>
</rss>
`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
