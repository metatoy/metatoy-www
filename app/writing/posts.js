// Every post, newest first. `date` is the publication date (YYYY-MM-DD).
// `listed: false` is a pre-release: the page is live at its URL but marked noindex, and it's left
// out of the Writing index, the home page, the sitemap and the RSS feed. On release day, set it to
// true (or remove it) in a one-line PR.
export const POSTS = [
  {
    slug: "fluentvalidation-rules-once-in-react",
    date: "2026-12-03",
    dateText: "December 3, 2026",
    short: "Dec 2026",
    title: "Write a FluentValidation rule once, enforce it in your React form",
    dek: "Cross-field rules defined once in ASP.NET Core, published in the OpenAPI document, and enforced unchanged in the browser. A C# Advent 2026 post.",
    listed: false, // pre-release; list on Dec 3 for C# Advent
  },
  {
    slug: "build-an-issue-triage-agent-on-github",
    date: "2026-11-26",
    dateText: "November 26, 2026",
    short: "Nov 2026",
    title: "Build an issue-triage agent on GitHub",
    dek: "A rulebook that routes issues, a confidence gate that decides when an agent should read the code, and the flywheel that turns human corrections into better rules. A hands-on tutorial on stock GitHub.",
  },
];

/** The posts the site lists: the Writing index, the home page, the sitemap and the RSS feed. */
export const LISTED_POSTS = POSTS.filter((p) => p.listed !== false);

/** True when the post with this slug is listed (a pre-release is not). */
export function isListed(slug) {
  return LISTED_POSTS.some((p) => p.slug === slug);
}
