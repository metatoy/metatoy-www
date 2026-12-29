import "../writing.css";
import Link from "next/link";
import { linker, GITHUB_EVENT } from "../links";
import { archivo, newsreader, mono } from "@/lib/fonts";
import { pageMetadata, SITE } from "@/lib/site";
import { isListed, shareMeta } from "../posts";
import CodeBlock from "@/components/CodeBlock";
import Icon from "@/components/Icon";

const SLUG = "react-native-validation-rules-from-your-api";
const PATH = `/writing/${SLUG}`;
const TITLE = "Your mobile app is still running last month's validation rules";
const DESCRIPTION =
  "On the web, a stale form fixes itself at the next page load. On a phone, old rules can stay installed for months. How to share your API's validation rules with a React Native app, and keep them current, with validonce.";
const PUBLISHED = "2026-12-24";
const DATE_TEXT = "December 24, 2026";
const REPO = "https://github.com/metatoy/validonce";
const GUIDE = `${REPO}/blob/main/docs/client-react-native.md`;
const EXAMPLE = `${REPO}/tree/main/examples/react-native-form`;
const PLAYGROUND = "https://playground.metatoy.com";
const t = linker("react-native-validation-rules-from-your-api");

const base = pageMetadata({ ...shareMeta(SLUG), title: TITLE, description: DESCRIPTION, path: PATH, noindex: !isListed(SLUG) });
export const metadata = {
  ...base,
  openGraph: { ...base.openGraph, type: "article", publishedTime: PUBLISHED, authors: ["Nathan O'Brien"] },
};

const JSON_LD = {
  "@context": "https://schema.org",
  "@type": "TechArticle",
  headline: TITLE,
  description: DESCRIPTION,
  datePublished: PUBLISHED,
  author: { "@type": "Person", name: "Nathan O'Brien", url: "https://github.com/nhunsaker" },
  publisher: { "@id": "https://metatoy.com/#organization" },
  mainEntityOfPage: `${SITE.url}${PATH}`,
};

const CODE_INSTALL = `npx expo install validonce zod react-hook-form @hookform/resolvers`;

const CODE_LOAD = `import { liveRules, type RuleSet } from "validonce";
import { rulesFromOpenApi } from "validonce/openapi";
import bundled from "./rules.fallback.json"; // written at build time

export async function loadRules(api: string) {
  try {
    const res = await fetch(\`\${api}/openapi.json\`);
    const rules = rulesFromOpenApi(await res.json(), "Contact");
    if (!rules) throw new Error("no x-validonce rules for Contact");
    return liveRules(rules, { schema: "Contact" });
  } catch {
    return liveRules(bundled as RuleSet, { schema: "Contact" });
  }
}`;

const CODE_SCHEMA = `import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { withRules } from "validonce/zod";

const schema = withRules(baseSchema, live, { messages });
const form = useForm({ resolver: zodResolver(schema), mode: "onChange" });`;

const CODE_SUBMIT = `import { rulesHeader } from "validonce";
import { fieldErrorsFromIssues, issuesFromResponse } from "validonce/server-errors";

const res = await fetch(\`\${api}/contacts\`, {
  method: "POST",
  headers: { "Content-Type": "application/json", ...rulesHeader(live) },
  body: JSON.stringify(values),
});
if (!res.ok) {
  const body: unknown = await res.json().catch(() => null);
  const serverErrors = fieldErrorsFromIssues(issuesFromResponse(body), messages, live.rules);
  // { postalCode: "Postal code is required in the US" }
}`;

const CODE_STALE = `import { isStaleRules, recoverStaleRules } from "validonce";

useEffect(() => live.subscribe(() => void form.trigger()), [live, form]); // re-check after a swap

if (res.status === 412) {
  const body = await res.json();
  if (isStaleRules(res.status, body)) await recoverStaleRules(live, body, { openapi: \`\${api}/openapi.json\` });
}`;

export default function Article() {
  return (
    <div className={`mt-writing ${archivo.variable} ${newsreader.variable} ${mono.variable}`}>
      <header className="nav">
        <div className="wrap">
          <Link className="logo" href="/">
            <img src="/brand/metatoy-mark.svg" alt="Metatoy" width="30" height="30" style={{ borderRadius: "6px", display: "block" }} />
            metatoy
          </Link>
          <Link className="nav-back" href="/writing">← Writing</Link>
        </div>
      </header>

      <article className="article">
        <div className="article-head">
          <div className="lbl">Writing · validonce</div>
          <h1>{TITLE}</h1>
          <p className="dek">
            On the web, a stale form fixes itself at the next page load. On a phone, old rules can stay installed for
            months. Here is how to share your API&rsquo;s rules with a React Native app, and keep them current.
          </p>
          <div className="byline">
            <img className="avatar" src="/writing/avatar-nathan-obrien.jpg?v=5" alt="" width="44" height="44" />
            <b>Nathan O&rsquo;Brien</b>
            <time dateTime={PUBLISHED}>{DATE_TEXT}</time>
          </div>
        </div>

        <p>
          At my last job, one problem stuck with me. It was a sticking point I&rsquo;d seen happen before.
        </p>
        <p>
          Validation rules are often more complex than they look. Take a field that is only required because of
          something you picked earlier: on a contact form, choose the United States and now a postal code is required.
          That rule lives on the server. Then someone writes it a second time in the app, by hand, so the form can check
          it while you type.
        </p>
        <p>
          On the web, the two copies drift apart and you find out from a support ticket. On mobile it&rsquo;s worse,
          because the copy in the app doesn&rsquo;t change when you deploy. It changes when each user updates, which can
          be months later. The server moves on, and thousands of phones keep enforcing the old rule.
        </p>
        <p>
          I built <a href={REPO} data-umami-event={GITHUB_EVENT} data-umami-event-post="react-native-validation-rules-from-your-api" data-umami-event-spot="inline">validonce</a>, an open-source library, so the rule is written once on the server and
          every client reads it. As of 0.6.1 that includes React Native.
        </p>

        <h2>It&rsquo;s the same package</h2>
        <p>
          There is no separate mobile library. It&rsquo;s the <code>validonce</code> package you&rsquo;d use in a React
          web app, with react-hook-form and Zod. Only the inputs change.
        </p>
        <CodeBlock lang="bash" code={CODE_INSTALL} />
        <p>
          It runs on Hermes, React Native&rsquo;s JavaScript engine. Every change to the library runs the full
          conformance suite under Hermes in CI, so a rule gives the same answer on the phone as it does on the server.
        </p>

        <h2>1. Load the rules when the app starts, and ship a copy</h2>
        <p>
          A phone can be offline. So fetch the rules from your API&rsquo;s OpenAPI document at start-up, and keep a
          bundled copy for when that fails:
        </p>
        <CodeBlock lang="ts" code={CODE_LOAD} />
        <p>
          This alone fixes most of the drift: an app that is online gets today&rsquo;s rules, whatever version it is.
          And a stale copy can never let bad data through, because the server checks every request again. It only
          changes what the form shows.
        </p>

        <h2>2. Attach them to your schema</h2>
        <CodeBlock lang="tsx" code={CODE_SCHEMA} />
        <p>
          <code>baseSchema</code> is your ordinary Zod object with the single-field checks. <code>messages</code> turns
          the server&rsquo;s message keys into your own wording, so the app can be translated without touching the
          server.
        </p>

        <h2>3. Put server errors under the right field</h2>
        <CodeBlock lang="ts" code={CODE_SUBMIT} />

        <h2>4. When the rules change while the app is open</h2>
        <p>
          That <code>rulesHeader(live)</code> line sends a short hash of the rules the app checked with. If you turn on
          the server&rsquo;s check (it is off by default), a request made with old rules gets a 412 with the current
          rules in it, and the app swaps them in:
        </p>
        <CodeBlock lang="ts" code={CODE_STALE} />
        <p>
          What the user sees: the fields they filled in stay filled in, the new error appears under the field it belongs
          to, and they fix it and send again. No &ldquo;please update the app&rdquo; wall.
        </p>
        <p>
          I ran this on an iOS simulator against a live backend. With Canada selected and no postal code, the form was
          valid under the app&rsquo;s rules. The server&rsquo;s rules had changed to require one in Canada too. One tap
          on Send, and the form showed &ldquo;Postal code is required in the US and Canada&rdquo; with everything else
          untouched.
        </p>

        <h2>What it doesn&rsquo;t do</h2>
        <ul>
          <li>It doesn&rsquo;t replace your server-side validation. The server is always the authority.</li>
          <li>
            It covers rules between fields (required when, compare, at least one of, exactly one of, all or none).
            Checks that need a database or the current time stay on the server.
          </li>
          <li>
            I&rsquo;ve run it on iOS. The Android side of React Native uses the same JavaScript engine and the same
            tests cover it, but I haven&rsquo;t tapped through it on an Android device.
          </li>
          <li>Native Android and iOS libraries (Kotlin and Swift) are planned, not built.</li>
        </ul>

        <h2>Try it</h2>
        <ul>
          <li>
            <a href={GUIDE} data-umami-event={GITHUB_EVENT} data-umami-event-post="react-native-validation-rules-from-your-api" data-umami-event-spot="try">The React Native guide</a> has the full walkthrough, including tests with Jest and no device.
          </li>
          <li>
            <a href={EXAMPLE} data-umami-event={GITHUB_EVENT} data-umami-event-post="react-native-validation-rules-from-your-api" data-umami-event-spot="try">The example app</a> is an Expo app that talks to a live demo backend.{" "}
            <code>pnpm --dir examples/react-native-form ios</code> opens it in the simulator.
          </li>
          <li>
            <a href={t(PLAYGROUND, "try")}>The playground</a> shows the same rules running in web forms, with a button that
            simulates a rule change on the server.
          </li>
        </ul>
        <p>
          validonce is open source, Apache-2.0. If it&rsquo;s useful to you, a <a href={REPO} data-umami-event={GITHUB_EVENT} data-umami-event-post="react-native-validation-rules-from-your-api" data-umami-event-spot="try">star on GitHub</a> helps
          other developers find it. And if you&rsquo;ve handled stale rules on mobile another way, I&rsquo;d like to hear
          how.
        </p>

        <div className="article-foot">
          <div className="row">
            <a href={GUIDE} data-umami-event={GITHUB_EVENT} data-umami-event-post="react-native-validation-rules-from-your-api" data-umami-event-spot="foot"><Icon name="article" />React Native guide<Icon name="external" size={13} className="ext" /></a>
            <a href={REPO} data-umami-event={GITHUB_EVENT} data-umami-event-post="react-native-validation-rules-from-your-api" data-umami-event-spot="foot"><Icon name="github" />validonce on GitHub<Icon name="external" size={13} className="ext" /></a>
            <Link href="/writing"><Icon name="article" />More writing</Link>
          </div>
        </div>
      </article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }} />
    </div>
  );
}
