import { SITE } from "../lib/site.js";

export default function robots() {
  return {
    // /demo/ holds private, password-protected pages: keep search engines out.
    rules: { userAgent: "*", allow: "/", disallow: "/demo/" },
    sitemap: `${SITE.url}/sitemap.xml`,
    host: SITE.url,
  };
}
