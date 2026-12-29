import "../writing.css";
import Link from "next/link";
import { linker, GITHUB_EVENT } from "../links";
import { archivo, newsreader, mono } from "@/lib/fonts";
import { pageMetadata, SITE } from "@/lib/site";
import { isListed, shareMeta } from "../posts";
import CodeBlock from "@/components/CodeBlock";
import Icon from "@/components/Icon";
import TryItCallout from "@/components/TryItCallout";
import ValidonceFlow from "@/components/ValidonceFlow";

const PATH = "/writing/fluentvalidation-rules-once-in-react";
const TITLE = "Stop writing your FluentValidation rules twice";
const DESCRIPTION =
  "Form validation written once in ASP.NET Core with FluentValidation, published in the OpenAPI document, and enforced unchanged in a React form. For cross-field rules like required-when and date ranges. A C# Advent 2026 post.";
const PUBLISHED = "2026-12-03";
const PLAYGROUND = "https://playground.metatoy.com/?backend=aspnet&frontend=react";
const t = linker("fluentvalidation-rules-once-in-react");
const DOCS = "https://validonce.metatoy.com";
const REPO = "https://github.com/metatoy/validonce";

const base = pageMetadata({ ...shareMeta("fluentvalidation-rules-once-in-react"), title: TITLE, description: DESCRIPTION, path: PATH, noindex: !isListed("fluentvalidation-rules-once-in-react") });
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

const CODE_BEFORE_CS = `RuleFor(x => x.Company).NotEmpty().When(x => x.Plan == "pro");
RuleFor(x => x.End).GreaterThanOrEqualTo(x => x.Start).When(x => x.End != null);`;

const CODE_BEFORE_TS = `.superRefine((v, ctx) => {
  if (v.plan === "pro" && !v.company)
    ctx.addIssue({ code: "custom", path: ["company"], message: "Company is required on the Pro plan" });
  if (v.start && v.end && v.end < v.start)
    ctx.addIssue({ code: "custom", path: ["end"], message: "End date must be on or after the start date" });
})`;

const CODE_VALIDATOR = `using Validonce;
using Validonce.FluentValidation;

public sealed class SignupValidator : ValidonceValidator<Signup>
{
    public SignupValidator()
    {
        RequiredWhen(x => x.Company, If.Eq(x => x.Plan, "pro"))
            .WithMessageKey("rules.company_required");
        Compare(x => x.End, CompareOp.Ge, x => x.Start)
            .WithMessageKey("rules.end_after_start");

        RuleFor(x => x.Email).NotEmpty(); // ordinary FluentValidation still works
    }
}`;

const CODE_REGISTER = `builder.Services.AddValidonce();
builder.Services.AddOpenApi(o => o.AddValidonceSchemaTransformer());

app.MapOpenApi();
app.MapPost("/signups", (Signup s) => Results.Ok(new { ok = true })).WithValidonce();`;

const CODE_OPENAPI = `"Signup": {
  "type": "object",
  "properties": { "plan": { ... }, "company": { ... }, "start": { ... }, "end": { ... } },
  "x-validonce": {
    "version": 1,
    "rules": [
      { "id": "Signup.required_when.company", "kind": "required_when", "field": "company",
        "when": { "eq": { "field": "plan", "value": "pro" } },
        "message": { "key": "rules.company_required" } },
      { "id": "Signup.compare.end", "kind": "compare",
        "left": { "field": "end" }, "op": "ge", "right": { "field": "start" }, "type": "date",
        "message": { "key": "rules.end_after_start" } }
    ]
  }
}`;

const CODE_REACT = `import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { rulesFromOpenApi } from "validonce/openapi";
import { withRules } from "validonce/zod";
import { z } from "zod";

const doc = await (await fetch("/openapi/v1.json")).json();
const rules = rulesFromOpenApi(doc, "Signup");

const messages = {
  "rules.company_required": "Company is required on the Pro plan",
  "rules.end_after_start": "End date must be on or after the start date",
};

const schema = withRules(
  z.object({
    plan: z.enum(["free", "pro"]),
    company: z.string().nullable(),
    email: z.string().min(1, "Email is required"),
    start: z.string().min(1, "Start date is required"),
    end: z.string().nullable(),
  }),
  rules,
  { messages },
);

const form = useForm({ resolver: zodResolver(schema) });`;

const CODE_422 = `import { fieldErrorsFromIssues, issuesFromResponse } from "validonce/server-errors";

const res = await fetch("/signups", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(values) });
if (!res.ok) {
  const body = await res.json().catch(() => null);
  const errors = fieldErrorsFromIssues(issuesFromResponse(body), messages);
  // { company: "Company is required on the Pro plan" }
}`;

const CODE_STALE_CS = `builder.Services.AddValidonce(o =>
{
    o.Rules = RulesMode.Enforce;      // Off (default), Report or Enforce
    o.IncludeRulesWhenStale = true;   // send the current rules in the 412
});`;

const CODE_STALE_TS = `import { isStaleRules, liveRules, recoverStaleRules, rulesHeader } from "validonce";

const live = liveRules(rules, { schema: "Signup" });   // rules the form can swap
const schema = withRules(baseSchema, live, { messages });

const res = await fetch("/signups", {
  method: "POST",
  headers: { "Content-Type": "application/json", ...rulesHeader(live) },
  body: JSON.stringify(values),
});
const body = await res.json().catch(() => null);
if (isStaleRules(res.status, body)) {
  await recoverStaleRules(live, body);   // take the current rules from the 412
  await form.trigger();                  // re-check what the user typed; nothing is lost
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
          <div className="lbl">Writing · C# Advent 2026</div>
          <h1>{TITLE}</h1>
          <p className="dek">
            Write the rule once in ASP.NET Core. Your React form enforces the same rule, and catches up on its own
            when the rule changes.
          </p>
          <div className="byline">
            <img className="avatar" src="/writing/avatar-nathan-obrien.jpg?v=5" alt="" width="44" height="44" />
            <b>Nathan O&rsquo;Brien</b>
            <time dateTime={PUBLISHED}>December 3, 2026</time>
          </div>
        </div>

        <p className="event-note">
          This post is part of the <a href="https://csadvent.christmas">2026 C# Advent calendar</a>: two C# posts a
          day, December 1 to 25. Thanks to the organizers for putting it together.
        </p>

        <p>
          I saw this problem first-hand in my 11 years at BuzzFeed: the same form validation written once in the
          backend and again in the frontend, and the two copies slowly drifting apart. Sharing one set of rules is the
          kind of fix every team agrees would be nice and nobody gets to. It stuck with me. I wanted to fix it not only
          for my future self, but to take a pass at solving it and share the result with the open-source community.
        </p>
        <p>
          Some form validation travels well. A required field, a maximum length or a pattern lands in your OpenAPI
          document as JSON Schema, and client generators turn it into frontend checks for free.
        </p>
        <p>Form validation that depends on more than one field doesn&rsquo;t travel at all. For example:</p>
        <ul>
          <li>Company is required when the user has selected the Pro plan.</li>
          <li>The end date can&rsquo;t be before the start date.</li>
          <li>The user must give an email or a phone number.</li>
        </ul>
        <p>
          In FluentValidation that&rsquo;s a <code>When</code> or a{" "}
          <code>GreaterThanOrEqualTo(x =&gt; x.Other)</code>, and JSON Schema has no good way to say it. So the
          frontend writes it again:
        </p>
        <CodeBlock lang="csharp" code={CODE_BEFORE_CS} />
        <CodeBlock lang="ts" code={CODE_BEFORE_TS} />
        <p>
          Two copies, two languages, two teams. They agree on the day they&rsquo;re written. Then someone changes one.
        </p>
        <TryItCallout
          post="fluentvalidation-rules-once-in-react"
          text="See it before you read the rest: the playground runs this exact setup, an ASP.NET Core backend and a React form, in your browser."
          playground={t(PLAYGROUND, "top")}
          quickstart={t(`${DOCS}/docs/getting-started-aspnet`, "top")}
        />

        <h2>Rules as data</h2>
        <p>
          <a href={REPO} data-umami-event={GITHUB_EVENT} data-umami-event-post="fluentvalidation-rules-once-in-react" data-umami-event-spot="inline">validonce</a> is an open-source library that writes these rules once, on the server, as data.
          There are five kinds of rule. They cover most form validation that involves more than one field:
        </p>
        <ul>
          <li><b>required_when:</b> a field is required when a condition holds (<code>plan</code> is <code>&quot;pro&quot;</code>).</li>
          <li><b>compare:</b> one field against another or a constant (<code>end &gt;= start</code>, dates, numbers or strings).</li>
          <li><b>at_least_one_of:</b> email or phone.</li>
          <li><b>exactly_one_of:</b> card or invoice, not both.</li>
          <li><b>all_or_none:</b> street, city and zip together.</li>
        </ul>
        <p>
          The server enforces them, publishes them in the OpenAPI document under <code>x-validonce</code>, and every
          client evaluates the same rules with the same semantics: what counts as blank, no type coercion, dates
          compared as dates. A shared conformance suite of 131 cases holds the C#, TypeScript, Python, Go and Java
          evaluators to identical results.
        </p>
        <ValidonceFlow />

        <h2>On the server: still FluentValidation</h2>
        <p>
          Install <code>Validonce.AspNetCore</code> and derive your validator from <code>ValidonceValidator&lt;T&gt;</code>,
          which is a FluentValidation <code>AbstractValidator&lt;T&gt;</code>. Validation
          that involves more than one field uses two new methods. Everything else stays plain FluentValidation.
        </p>
        <CodeBlock lang="csharp" code={CODE_VALIDATOR} />
        <p>Register it, and turn on the OpenAPI transformer:</p>
        <CodeBlock lang="csharp" code={CODE_REGISTER} />
        <p>
          A request that breaks a rule gets a 422 with the usual problem details, plus a machine-readable list of what
          failed. And <code>/openapi/v1.json</code> now carries the rules, using the JSON names your API serializes:
        </p>
        <CodeBlock lang="json" code={CODE_OPENAPI} />

        <h2>In the browser: read the rules, don&rsquo;t rewrite them</h2>
        <p>
          The React form fetches the OpenAPI document (or extracts the rules at build time), and{" "}
          <code>withRules</code>{" "}attaches them to an ordinary Zod schema. react-hook-form doesn&rsquo;t know anything
          changed.
        </p>
        <CodeBlock lang="tsx" code={CODE_REACT} />
        <p>
          The messages are keys, so the browser can show its own wording and translations while the server stays
          language-neutral. Change the rule in C# and the form follows on the next load.
        </p>
        <p>
          The server is still the authority: a client can be old, or skip the check. Its 422 maps back onto the same
          fields with the same messages:
        </p>
        <CodeBlock lang="ts" code={CODE_422} />

        <h2>When the frontend is out of date</h2>
        <p>
          Sharing the rules fixes the copy problem and exposes a newer one: a frontend running old rules. A tab left open
          over lunch, rules bundled into last week&rsquo;s build, a cached OpenAPI document, a mobile app nobody has
          updated. You change a rule on the server, and those forms keep checking yesterday&rsquo;s version. The server
          still rejects bad input, but the user sees errors their form never showed them.
        </p>
        <p>
          New in validonce 0.6, the server can tell. Each client sends a hash of the rules it checked with, in a{" "}
          <code>Validonce-Rules</code>{" "}header, and the server compares it with the rules it enforces. In report mode it
          handles the request and flags it, so you can count stale clients first. In enforce mode it answers 412 before
          your handler runs, with the current rules in the body:
        </p>
        <figure className="demo">
          <img
            src="/writing/validonce-stale-rules.gif"
            width="460"
            height="741"
            alt="The validonce playground with an ASP.NET Core backend and a React form. First, report mode: the server's rule changes so Canada needs a postal code, the open tab keeps the old rules, and on submit the user gets a postal code error from the server that the form never showed. Then enforce mode: the same change, and on submit the server answers 412, the form swaps in the new rules, keeps the user's answers and highlights the postal code field."
          />
          <figcaption>
            Report mode first, which is how production behaves today. Then enforce mode. Recorded on the{" "}
            <a href={t(PLAYGROUND, "inline")}>playground</a>.
          </figcaption>
        </figure>
        <CodeBlock lang="csharp" code={CODE_STALE_CS} />
        <p>
          The browser swaps in the new rules and re-checks what the user already typed, so the new error shows up right
          in the form, with no reload and no lost input:
        </p>
        <CodeBlock lang="ts" code={CODE_STALE_TS} />
        <p>
          The <a href={t(`${DOCS}/docs/keeping-clients-current`, "inline")}>keeping clients current</a>{" "}guide covers the other five
          backends, a grace period for the last release&rsquo;s rules, and a CI check that fails the build when bundled
          rules drift. The playground&rsquo;s &ldquo;Simulate a rule change&rdquo; button shows it end to end.
        </p>

        <h2>One set of rules, every frontend</h2>
        <p>
          The same rule set runs in React, Angular, Vue and plain HTML forms, and every evaluator passes the same
          conformance suite. So the checkout form, the admin tool built in another framework and the embedded widget
          reject exactly the same inputs, with the same messages. The playground shows four frontends checking one set
          of rules.
        </p>
        <p>
          Mobile is next: React Native, Android and iOS clients are planned for the next release, held to the same
          suite. A rule checked in your web app will give the same answer in your mobile app, down to the error message.
        </p>

        <h2>What it won&rsquo;t do</h2>
        <p>
          Some checks shouldn&rsquo;t move, and the format is deliberately small so it says no clearly. Arithmetic
          between fields (<code>subtotal + tax == total</code>), comparisons against &ldquo;now&rdquo;, and anything
          that calls a database or a service (&ldquo;this email is already registered&rdquo;) stay in your
          FluentValidation code, on the server. A rule can also be marked <code>.ServerOnly()</code>{" "}when the browser
          shouldn&rsquo;t run it.
        </p>

        <h2>Try it</h2>
        <ul>
          <li>
            <a href={t(PLAYGROUND, "try")}>The playground</a> runs a live ASP.NET Core backend with a React form; swap in
            Angular, Vue or a plain HTML form, or a different backend, without changing the rules.
          </li>
          <li>
            <a href={t(`${DOCS}/docs/getting-started-aspnet`, "try")}>Getting started with ASP.NET Core</a> and the{" "}
            <a href={t(`${DOCS}/docs/client-react`, "try")}>React guide</a> on the docs site.
          </li>
          <li>
            Already have a pile of <code>When</code> clauses? The validonce Claude Code plugin finds them in the validators
            you already have and drafts the rules, and its full version proves nothing changed by running your old
            validator against the new rules on generated inputs. See{" "}
            <a href={t(`${DOCS}/docs/agentic-migration`, "try")}>migrating with an agent</a>.
          </li>
          <li>
            If you find this useful, please <a href={REPO} data-umami-event={GITHUB_EVENT} data-umami-event-post="fluentvalidation-rules-once-in-react" data-umami-event-spot="try">give validonce a star on GitHub</a>. It helps other
            developers find it.
          </li>
        </ul>
        <p>
          validonce is Apache-2.0, on NuGet as <code>Validonce.AspNetCore</code> and on npm as{" "}
          <code>validonce</code>. Issues and ideas are welcome on <a href={REPO} data-umami-event={GITHUB_EVENT} data-umami-event-post="fluentvalidation-rules-once-in-react" data-umami-event-spot="try">GitHub</a>.
        </p>

        <div className="article-foot">
          <div className="row">
            <a href={t(PLAYGROUND, "foot")}><Icon name="play" />Open the playground<Icon name="external" size={13} className="ext" /></a>
            <a href={REPO} data-umami-event={GITHUB_EVENT} data-umami-event-post="fluentvalidation-rules-once-in-react" data-umami-event-spot="foot"><Icon name="github" />validonce on GitHub<Icon name="external" size={13} className="ext" /></a>
            <Link href="/writing"><Icon name="article" />More writing</Link>
          </div>
        </div>
      </article>
      {/* Structured data last: text extractors that keep script contents (like the C# Advent blurb check)
          would otherwise read this JSON before the post. */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }} />
    </div>
  );
}
