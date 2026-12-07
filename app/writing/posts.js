// Every post, newest first. `date` is the publication date (YYYY-MM-DD).
// `listed: false` is a pre-release: the page is live at its URL but marked noindex, and it's left
// out of the Writing index, the home page, the sitemap and the RSS feed. On release day, set it to
// true (or remove it) in a one-line PR.
export const POSTS = [
  {
    slug: "react-native-validation-rules-from-your-api",
    date: "2026-12-24",
    dateText: "December 24, 2026",
    short: "Dec 2026",
    title: "Your mobile app is still running last month's validation rules",
    dek: "On the web, a stale form fixes itself at the next page load. On a phone, old rules can stay installed for months. How to share your API's rules with a React Native app, and keep them current.",
    listed: false,
  },
  {
    slug: "tanstack-form-validation-rules-from-your-api",
    date: "2026-12-17",
    dateText: "December 17, 2026",
    short: "Dec 2026",
    title: "TanStack Form, with the validation rules your API already has",
    dek: "Your server already knows that a field is required because of an earlier choice. Your TanStack Form can enforce the same rule without a second copy.",
    listed: false,
  },
  {
    slug: "fastapi-react-shared-validation-rules",
    date: "2026-12-07",
    dateText: "December 7, 2026",
    short: "Dec 2026",
    title: "Tutorial: one set of validation rules for FastAPI and React",
    dek: "Build a FastAPI backend and a React form that share their cross-field rules. Write the rule once on a Pydantic model; the form enforces it as you type, and server errors land on the right field.",
    listed: true,
  },
  {
    slug: "fluentvalidation-rules-once-in-react",
    date: "2026-12-03",
    dateText: "December 3, 2026",
    short: "Dec 2026",
    title: "Stop writing your FluentValidation rules twice",
    dek: "Write the rule once in ASP.NET Core. Your React form enforces the same rule, and catches up on its own when the rule changes. A C# Advent 2026 post.",
    listed: true,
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

// Link-preview metadata for a post: its share card (made by scripts/make-og.mjs) and its short dek.
export function shareMeta(slug) {
  const post = POSTS.find((p) => p.slug === slug);
  return { image: `/og/writing/${slug}.png`, shareDescription: post?.dek };
}
