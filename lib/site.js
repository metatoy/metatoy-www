// Shared site constants for metatoy-www — the Metatoy studio landing at
// metatoy.com. (The Sorb marketing site moved to its own repo/domain,
// www.sorbcloud.com, on 2026-08-05.) Kept dependency-free so any page or
// route handler can import it.

export const SITE = {
  name: "Metatoy",
  studio: "Metatoy",
  url: "https://metatoy.com",
  // The developer tool, now on its own domain.
  sorbUrl: "https://www.sorbcloud.com",
  // GitHub org (studio umbrella).
  githubUrl: "https://github.com/metatoy",
  // Public studio mailbox.
  contactEmail: "hello@metatoy.com",
  accent: "#f26722",
  description:
    "Metatoy is a workshop of one — a developer tool (Sorb) and a consumer game (woords) built side by side. One founder, two products.",
};

/**
 * Build a per-page metadata object (Next App Router `metadata` export).
 * @param {{ title?: string, description?: string, path?: string, noindex?: boolean }} opts
 */
// `image` (a 1200x630 PNG under public/) and `shareDescription` (a short line for link previews) are optional;
// without them a page shares the site card and its full description.
export function pageMetadata({ title, description, path = "/", noindex = false, image, shareDescription } = {}) {
  const fullTitle = title ? `${title} — ${SITE.name}` : SITE.name;
  const desc = description ?? SITE.description;
  const shareDesc = shareDescription ?? desc;
  const shareImage = image ?? "/og/metatoy-og.png";
  return {
    title: { absolute: fullTitle },
    description: desc,
    // Every page advertises the Writing RSS feed (a page's `alternates` replaces the layout's).
    alternates: { canonical: path, types: { "application/rss+xml": `${SITE.url}/writing/rss.xml` } },
    robots: noindex
      ? { index: false, follow: false }
      : { index: true, follow: true },
    openGraph: {
      title: fullTitle,
      description: shareDesc,
      url: `${SITE.url}${path}`,
      siteName: SITE.name,
      type: "website",
      images: [{ url: shareImage, width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: shareDesc,
      images: [shareImage],
    },
  };
}
