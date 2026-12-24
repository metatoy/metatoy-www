// Private demo pages at /demo/<slug>: NOT FOR SEARCH ENGINES. Do not index, do not link.
// Every response sends X-Robots-Tag noindex, robots.js disallows /demo/, and each page carries a noindex meta tag.
//
// Simple server-side auth prompt (HTTP Basic). The page is stored encrypted in lib/private-demos/<slug>.json
// (AES-256-GCM, key from the password with scrypt), so this public repo holds no readable content and no secret.
// The password itself is the key: a wrong password fails to decrypt and gets the prompt again.
import { scrypt, createDecipheriv, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import demo20261224el from "../../../lib/private-demos/20261224el.json";

const PAGES = { "20261224el": { user: "nate", blob: demo20261224el } };
const scryptAsync = promisify(scrypt);
const NOINDEX = "noindex, nofollow, noarchive";

function prompt() {
  return new Response("Authentication required.", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="Private", charset="UTF-8"', "X-Robots-Tag": NOINDEX, "Cache-Control": "no-store" },
  });
}

export const dynamic = "force-dynamic";

export async function GET(request, { params }) {
  const { slug } = await params;
  const page = PAGES[slug];
  if (!page) return new Response("Not found", { status: 404, headers: { "X-Robots-Tag": NOINDEX } });

  const auth = request.headers.get("authorization") || "";
  if (!auth.startsWith("Basic ")) return prompt();
  const decoded = Buffer.from(auth.slice(6), "base64").toString("utf8");
  const i = decoded.indexOf(":");
  if (i < 0) return prompt();
  const user = Buffer.from(decoded.slice(0, i)), want = Buffer.from(page.user);
  if (user.length !== want.length || !timingSafeEqual(user, want)) return prompt();

  const b = page.blob;
  try {
    const key = await scryptAsync(decoded.slice(i + 1), Buffer.from(b.salt, "base64"), 32, { N: 2 ** 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 });
    const d = createDecipheriv("aes-256-gcm", key, Buffer.from(b.iv, "base64"));
    d.setAuthTag(Buffer.from(b.tag, "base64"));
    const html = Buffer.concat([d.update(Buffer.from(b.data, "base64")), d.final()]).toString("utf8");
    return new Response(html, {
      headers: { "Content-Type": "text/html; charset=utf-8", "X-Robots-Tag": NOINDEX, "Cache-Control": "private, no-store" },
    });
  } catch {
    return prompt();
  }
}
