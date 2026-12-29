import "../writing.css";
import Link from "next/link";
import { linker, GITHUB_EVENT } from "../links";
import { archivo, newsreader, mono } from "@/lib/fonts";
import { pageMetadata, SITE } from "@/lib/site";
import { isListed, shareMeta } from "../posts";
import CodeBlock from "@/components/CodeBlock";
import Icon from "@/components/Icon";

const SLUG = "tanstack-form-validation-rules-from-your-api";
const PATH = `/writing/${SLUG}`;
const TITLE = "TanStack Form, with the validation rules your API already has";
const DESCRIPTION =
  "Your server already knows that a field is required because of an earlier choice. Your TanStack Form can enforce the same rule without a second copy, using validonce and the Zod schema TanStack Form already accepts.";
const PUBLISHED = "2026-12-17";
const DATE_TEXT = "December 17, 2026";
const PLAYGROUND = "https://playground.metatoy.com/?backend=fastapi&frontend=tanstack";
const t = linker("tanstack-form-validation-rules-from-your-api");
const REPO = "https://github.com/metatoy/validonce";
const GUIDE = `${REPO}/blob/main/docs/client-tanstack-form.md`;
const EXAMPLE = `${REPO}/tree/main/examples/tanstack-form`;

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

const CODE_INSTALL = `pnpm add validonce zod @tanstack/react-form`;

const CODE_LOAD = `import { rulesFromOpenApi } from "validonce/openapi";

const doc: unknown = await (await fetch("/openapi.json")).json();
const rules = rulesFromOpenApi(doc, "Signup");
if (!rules) throw new Error("no x-validonce rules for Signup");`;

const CODE_FORM = `import { useForm } from "@tanstack/react-form";
import { withRules } from "validonce/zod";
import { z } from "zod";

const messages = {
  "rules.company_required": "Company is required on the Pro plan",
  "rules.end_after_start": "End date must be on or after the start date",
};

const baseSchema = z.object({
  plan: z.enum(["free", "pro"]),
  company: z.string().nullable(),
  email: z.string().min(1, "Email is required"),
  start: z.string().min(1, "Start date is required"),
  end: z.string().nullable(),
});

const schema = withRules(baseSchema, rules, { messages });

const form = useForm({
  defaultValues: { plan: "free", company: null, email: "", start: "", end: null } as z.input<typeof baseSchema>,
  validators: { onChange: schema, onSubmit: schema },
});`;

const CODE_SUBMIT = `import { fieldErrorsFromIssues, issuesFromResponse } from "validonce/server-errors";

onSubmitAsync: async ({ value }) => {
  const res = await fetch("/signups", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(value),
  });
  if (res.ok) return undefined;
  const body: unknown = await res.json().catch(() => null);
  return { fields: fieldErrorsFromIssues(issuesFromResponse(body), messages, rules) };
},`;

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
            Your server already knows that a field is required because of an earlier choice. Your TanStack Form can
            enforce the same rule without a second copy.
          </p>
          <div className="byline">
            <img className="avatar" src="/writing/avatar-nathan-obrien.jpg?v=5" alt="" width="44" height="44" />
            <b>Nathan O&rsquo;Brien</b>
            <time dateTime={PUBLISHED}>{DATE_TEXT}</time>
          </div>
        </div>

        <p>
          At my last job, one problem stuck with me. It was a sticking point I&rsquo;d seen happen before, on other teams
          and other stacks.
        </p>
        <p>
          Validation rules are often more complex than they look. Take a field that is only required because of
          something you picked earlier: choose the Pro plan on a sign-up form, and now you have to enter a company name.
          That rule lives on the server. Then someone writes the same rule a second time, by hand, in the browser, so
          the form can check it while you type.
        </p>
        <p>
          Now there are two copies of one rule. A few releases later someone changes one copy and not the other. The form
          tells you everything is fine, and the server says no.
        </p>
        <p>
          I built <a href={REPO} data-umami-event={GITHUB_EVENT} data-umami-event-post="tanstack-form-validation-rules-from-your-api" data-umami-event-spot="inline">validonce</a>, an open-source library, to get rid of the second copy. You write the rule
          once on the server, it travels in your OpenAPI document, and the form reads it from there. This post shows it
          with TanStack Form, which turned out to need no adapter at all.
        </p>

        <h2>Why it just works</h2>
        <p>
          TanStack Form takes a Zod schema as a validator. validonce&rsquo;s <code>withRules</code> takes a Zod schema,
          attaches the server&rsquo;s rules, and gives you back a Zod schema. So there is nothing in between to install.
        </p>
        <CodeBlock lang="bash" code={CODE_INSTALL} />

        <h2>1. Load the rules from your API</h2>
        <CodeBlock lang="ts" code={CODE_LOAD} />
        <p>
          The server put them there. On FastAPI that is a list on the Pydantic model; on ASP.NET Core it is two methods
          in a FluentValidation validator. There are six server stacks to choose from.
        </p>

        <h2>2. Give the schema to the form</h2>
        <CodeBlock lang="tsx" code={CODE_FORM} />
        <p>
          Notice what the base schema does not contain: anything about the Pro plan. It only checks single fields. The
          rules between fields come from the server.
        </p>
        <p>
          One thing to get right: the schema goes on the <b>form</b>, not on a field. A rule reads more than one field,
          so it belongs to the form&rsquo;s validators. TanStack Form then puts each error on the field the rule names.
        </p>

        <h2>3. Fields that depend on each other need no wiring</h2>
        <p>
          This was the part I expected to write a helper for, and didn&rsquo;t have to. The form-level validator runs on
          every change, so when you choose Pro, the Company error appears without you touching Company. Move the start
          date earlier and the End error clears.
        </p>
        <p>
          The other side of that: every error exists from the first keystroke, including &ldquo;Email is required&rdquo;
          on a field the user hasn&rsquo;t reached yet. The example app shows a field&rsquo;s error once the user has
          changed that field, changed a field a rule links it to, or tried to send the form.{" "}
          <code>dependentFields(rules)</code> from <code>validonce/deps</code> tells you the links.
        </p>

        <h2>4. The server still has the last word</h2>
        <p>
          A user can have an old tab open, or skip the browser checks entirely, so the server checks again. Send the form
          in <code>onSubmitAsync</code> and hand the server&rsquo;s errors back as <code>fields</code>. They land under
          the same inputs with the same messages:
        </p>
        <CodeBlock lang="tsx" code={CODE_SUBMIT} />

        <h2>What I checked, and what I didn&rsquo;t</h2>
        <p>
          The example form runs in CI against ASP.NET Core and FastAPI in a real browser. It reuses the browser tests
          written for the react-hook-form example without changing a line of them, which is a decent sign that the two
          behave the same. Recovery from stale rules (a tab that loaded yesterday&rsquo;s rules) works too, and the guide
          shows the code.
        </p>
        <p>
          I have only tested the React adapter. The Vue, Solid, Svelte and Angular adapters take the same form-level
          validators, so the same schema should work there, but I haven&rsquo;t run them. If you use another validator,
          validonce 0.7 also wraps Valibot, ArkType and any Standard Schema validator, and TanStack Form takes those the
          same way.
        </p>

        <h2>Try it</h2>
        <ul>
          <li>
            <a href={t(PLAYGROUND, "try")}>The playground</a> has TanStack Form as a frontend. Pick any backend and watch the same
            rules run on both sides. Nothing to install.
          </li>
          <li>
            <a href={GUIDE} data-umami-event={GITHUB_EVENT} data-umami-event-post="tanstack-form-validation-rules-from-your-api" data-umami-event-spot="try">The TanStack Form guide</a> has the full version, including stale-rule recovery.
          </li>
          <li>
            <a href={EXAMPLE} data-umami-event={GITHUB_EVENT} data-umami-event-post="tanstack-form-validation-rules-from-your-api" data-umami-event-spot="try">The example form</a> is the complete app.
          </li>
        </ul>
        <p>
          validonce is open source, Apache-2.0. If this saves you a copy of your rules, a{" "}
          <a href={REPO} data-umami-event={GITHUB_EVENT} data-umami-event-post="tanstack-form-validation-rules-from-your-api" data-umami-event-spot="try">star on GitHub</a> helps other developers find it. And if you&rsquo;ve solved this problem
          another way, I&rsquo;d like to hear how.
        </p>

        <div className="article-foot">
          <div className="row">
            <a href={t(PLAYGROUND, "foot")}><Icon name="play" />Open the playground<Icon name="external" size={13} className="ext" /></a>
            <a href={REPO} data-umami-event={GITHUB_EVENT} data-umami-event-post="tanstack-form-validation-rules-from-your-api" data-umami-event-spot="foot"><Icon name="github" />validonce on GitHub<Icon name="external" size={13} className="ext" /></a>
            <Link href="/writing"><Icon name="article" />More writing</Link>
          </div>
        </div>
      </article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }} />
    </div>
  );
}
