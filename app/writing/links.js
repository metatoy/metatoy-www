// Campaign tags for links from a writing post to the validonce sites (playground, docs).
// Umami on those sites reads utm_* values, so each post and each spot on the page can be counted.
// GitHub ignores utm_* values, so GitHub links are counted with a click event instead (see GITHUB_EVENT).

const TAGGED_HOSTS = new Set(["playground.metatoy.com", "validonce.metatoy.com"]);

export const GITHUB_EVENT = "writing-github";

/**
 * Add utm_source / utm_medium / utm_campaign / utm_content to a validonce link.
 * Keeps any existing query (for example the playground's ?backend=&frontend=) and the hash.
 * Links to other hosts come back unchanged.
 * @param {string} href
 * @param {{ post: string, spot: "top" | "inline" | "try" | "foot" }} where
 */
export function tracked(href, { post, spot }) {
  const url = new URL(href);
  if (!TAGGED_HOSTS.has(url.hostname)) return href;
  url.searchParams.set("utm_source", "metatoy.com");
  url.searchParams.set("utm_medium", "article");
  url.searchParams.set("utm_campaign", post);
  url.searchParams.set("utm_content", spot);
  return url.toString();
}

/** A per-post shorthand: const t = linker("my-post"); t(PLAYGROUND, "try"). */
export function linker(post) {
  return (href, spot) => tracked(href, { post, spot });
}
