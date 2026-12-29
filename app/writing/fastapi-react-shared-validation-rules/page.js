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

const SLUG = "fastapi-react-shared-validation-rules";
const PATH = `/writing/${SLUG}`;
const TITLE = "Tutorial: one set of validation rules for FastAPI and React";
const DESCRIPTION =
  "A step-by-step tutorial: build a FastAPI backend and a React form that share their cross-field validation rules. Write the rule once on a Pydantic model, publish it in OpenAPI, and enforce it in react-hook-form with Zod.";
const PUBLISHED = "2026-12-07";
const DATE_TEXT = "December 7, 2026";
const PLAYGROUND = "https://playground.metatoy.com/?backend=fastapi&frontend=react";
const t = linker("fastapi-react-shared-validation-rules");
const DOCS = "https://validonce.metatoy.com";
const REPO = "https://github.com/metatoy/validonce";
const VIDEO = "/writing/validonce-fastapi-react.mp4";
const POSTER = "/writing/validonce-fastapi-react.png";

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

const CODE_BEFORE_PY = `@model_validator(mode="after")
def check_company(self):
    if self.plan == "pro" and not self.company:
        raise ValueError("Company is required on the Pro plan")
    return self`;

const CODE_BEFORE_TS = `.superRefine((v, ctx) => {
  if (v.plan === "pro" && !v.company)
    ctx.addIssue({ code: "custom", path: ["company"], message: "Company is required on the Pro plan" });
})`;

const CODE_SETUP_PY = `mkdir signup && cd signup
mkdir api && cd api
python3 -m venv .venv && source .venv/bin/activate
pip install fastapi uvicorn validonce`;

const CODE_MAIN_PY = `from datetime import date
from typing import Literal

from fastapi import FastAPI
from pydantic import Field
from validonce import F, ValidonceModel, when


class Signup(ValidonceModel):
    plan: Literal["free", "pro"]
    company: str | None = None
    email: str = Field(min_length=1)
    start: date
    end: date | None = None

    __rules__ = [
        when(F.plan == "pro").require(F.company, key="rules.company_required"),
        F.end.ge(F.start, key="rules.end_after_start"),
    ]


app = FastAPI(separate_input_output_schemas=False)


@app.post("/signups")
def create_signup(body: Signup) -> dict[str, bool]:
    return {"ok": True}`;

const CODE_RUN_PY = `uvicorn main:app --reload --port 8000`;

const CODE_CURL = `curl -s localhost:8000/signups \\
  -H "Content-Type: application/json" \\
  -d '{"plan": "pro", "email": "dana@example.test", "start": "2026-12-01"}'`;

const CODE_422 = `{"detail": [{
  "type": "validonce.required_when",
  "loc": ["body", "company"],
  "msg": "rules.company_required",
  "input": null,
  "ctx": {"ruleId": "Signup.required_when.company",
          "key": "rules.company_required", "params": {}}
}]}`;

const CODE_OPENAPI = `"Signup": {
  "type": "object",
  "properties": { "plan": { ... }, "company": { ... }, "email": { ... }, "start": { ... }, "end": { ... } },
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

const CODE_SETUP_JS = `cd ..
npm create vite@latest web -- --template react-ts
cd web
npm install validonce zod react-hook-form @hookform/resolvers`;

const CODE_VITE = `import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // /api/signups → http://localhost:8000/signups
      "/api": { target: "http://localhost:8000", rewrite: (p) => p.replace(/^\\/api/, "") },
    },
  },
});`;

const CODE_APP = `import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import type { RuleSet } from "validonce";
import { rulesFromOpenApi } from "validonce/openapi";
import { registerDeps } from "validonce/react-hook-form";
import { fieldErrorsFromIssues, issuesFromResponse } from "validonce/server-errors";
import { withRules } from "validonce/zod";
import { z } from "zod";

// The words the user sees. The server only sends keys.
const messages = {
  "rules.company_required": "Company is required on the Pro plan",
  "rules.end_after_start": "End date must be on or after the start date",
};

// Per-field checks only. The rules between fields come from the server.
const baseSchema = z.object({
  plan: z.enum(["free", "pro"]),
  company: z.string().nullable(),
  email: z.string().min(1, "Email is required"),
  start: z.string().min(1, "Start date is required"),
  end: z.string().nullable(),
});
type Values = z.input<typeof baseSchema>;
type Field = keyof Values;

export default function App() {
  const [rules, setRules] = useState<RuleSet | null>(null);

  useEffect(() => {
    fetch("/api/openapi.json")
      .then((r) => r.json())
      .then((doc) => setRules(rulesFromOpenApi(doc, "Signup") ?? null));
  }, []);

  return rules ? <SignupForm rules={rules} /> : <p>Loading rules…</p>;
}

function SignupForm({ rules }: { rules: RuleSet }) {
  const schema = useMemo(() => withRules(baseSchema, rules, { messages }), [rules]);
  // Changing Plan re-checks Company, because a rule reads both.
  const deps = useMemo(() => registerDeps<Field>(rules), [rules]);
  const blankIsNull = (v: string) => (v === "" ? null : v);

  const [saved, setSaved] = useState(false);
  const { register, handleSubmit, setError, formState: { errors } } =
    useForm<Values>({
      resolver: zodResolver(schema),
      mode: "onChange",
      defaultValues: { plan: "free", company: null, email: "", start: "", end: null },
    });

  async function onSubmit(values: Values) {
    const res = await fetch("/api/signups", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    setSaved(res.ok);
    if (res.ok) return;
    // The server is still the authority. Put its 422 on the same fields.
    const body = await res.json().catch(() => null);
    const fieldErrors = fieldErrorsFromIssues(issuesFromResponse(body), messages, rules);
    for (const [name, message] of Object.entries(fieldErrors)) {
      setError(name as Field, { message });
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)}>
      <label>Plan
        <select {...register("plan", deps("plan"))}>
          <option value="free">Free</option>
          <option value="pro">Pro</option>
        </select>
      </label>
      <label>Company
        <input {...register("company", { ...deps("company"), setValueAs: blankIsNull })} />
      </label>
      <p className="error">{errors.company?.message}</p>
      <label>Email
        <input {...register("email", deps("email"))} />
      </label>
      <p className="error">{errors.email?.message}</p>
      <label>Start date
        <input type="date" {...register("start", deps("start"))} />
      </label>
      <p className="error">{errors.start?.message}</p>
      <label>End date
        <input type="date" {...register("end", { ...deps("end"), setValueAs: blankIsNull })} />
      </label>
      <p className="error">{errors.end?.message}</p>
      <button type="submit">Sign up</button>
      {saved && <p>Saved</p>}
    </form>
  );
}`;

const CODE_CSS = `form { display: grid; gap: 0.75rem; max-width: 22rem; margin: 2rem auto; text-align: left; }
label { display: grid; gap: 0.25rem; font-weight: 600; }
input, select, button { font: inherit; padding: 0.4rem; }
.error { color: #b42318; margin: 0; min-height: 1.2em; }`;

const CODE_RUN_JS = `npm run dev`;

const CODE_NEW_RULE_PY = `    __rules__ = [
        when(F.plan == "pro").require(F.company, key="rules.company_required"),
        when(F.plan == "pro").require(F.end, key="rules.end_required_pro"),
        F.end.ge(F.start, key="rules.end_after_start"),
    ]`;

const CODE_NEW_RULE_TS = `const messages = {
  "rules.company_required": "Company is required on the Pro plan",
  "rules.end_required_pro": "Pro plans need an end date",
  "rules.end_after_start": "End date must be on or after the start date",
};`;

const CODE_ENFORCE_PY = `from fastapi import Depends
from validonce.fastapi import add_rules_exception_handler, rules_check

add_rules_exception_handler(app)

@app.post(
    "/signups",
    dependencies=[Depends(rules_check(Signup, mode="enforce", expose_current=True, include_rules=True))],
)
def create_signup(body: Signup) -> dict[str, bool]:
    return {"ok": True}`;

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
          <div className="lbl">Writing · Tutorial</div>
          <h1>{TITLE}</h1>
          <p className="dek">
            Write a cross-field rule once on a Pydantic model. Your React form enforces it as the user types, and the
            server&rsquo;s errors land on the right field.
          </p>
          <div className="byline">
            <img className="avatar" src="/writing/avatar-nathan-obrien.jpg?v=5" alt="" width="44" height="44" />
            <b>Nathan O&rsquo;Brien</b>
            <time dateTime={PUBLISHED}>{DATE_TEXT}</time>
          </div>
        </div>

        <figure className="demo">
          <video src={VIDEO} poster={POSTER} width="460" height="575" autoPlay muted loop playsInline controls
            aria-label="The finished tutorial app. Choosing the Pro plan makes Company required as the user types. An end date before the start date is caught. Then a new rule is added in Python, the page reloads, and the form enforces it without any change to the React validation code." />
          <figcaption>What you&rsquo;ll build: one rule set, written in Python, enforced in the browser.</figcaption>
        </figure>

        <p>
          At my last job the stack was React on the front and Python on the back, and one problem stuck with me. It
          was a sticking point I&rsquo;d seen before: every form had its validation written twice, once on the server
          and once in the browser. The two copies agreed on the day they were written, and then someone changed one of
          them.
        </p>
        <p>
          Simple checks travel on their own. A required field or a maximum length lands in FastAPI&rsquo;s OpenAPI
          document as JSON Schema, and client generators pick it up. Checks between fields don&rsquo;t. &ldquo;Company is
          required on the Pro plan&rdquo; or &ldquo;the end date can&rsquo;t be before the start date&rdquo; live in a
          Pydantic <code>@model_validator</code>, which is Python code that never reaches the OpenAPI document:
        </p>
        <CodeBlock lang="python" code={CODE_BEFORE_PY} />
        <p>So the React side writes it again:</p>
        <CodeBlock lang="ts" code={CODE_BEFORE_TS} />
        <p>
          There&rsquo;s a second problem hiding in the Python version. A <code>ValueError</code> from a model validator
          belongs to the whole body, not to <code>company</code>, so the 422 can&rsquo;t tell the form which field to
          mark.
        </p>
        <p>
          In this tutorial you&rsquo;ll fix both with <a href={REPO} data-umami-event={GITHUB_EVENT} data-umami-event-post="fastapi-react-shared-validation-rules" data-umami-event-spot="inline">validonce</a>, an open-source library I built
          for exactly this. You&rsquo;ll build a small sign-up API in FastAPI and a React form that reads its rules from
          the API, then change a rule in Python and watch the form follow. It takes about 20 minutes.
        </p>
        <ValidonceFlow />

        <h2>What you need</h2>
        <ul>
          <li>
            Python 3.10 or later. Check with <code>python3 --version</code>; the Python that ships with macOS is
            older.
          </li>
          <li>Node.js 20 or later.</li>
          <li>Some familiarity with FastAPI and React. You don&rsquo;t need to know Zod or react-hook-form already.</li>
        </ul>
        <TryItCallout
          post="fastapi-react-shared-validation-rules"
          text="Rather see the result first? The playground runs this exact pairing, a FastAPI backend and a React form, in your browser."
          playground={t(PLAYGROUND, "top")}
          quickstart={t(`${DOCS}/docs/getting-started-fastapi`, "top")}
        />

        <h2>Step 1: create the FastAPI app</h2>
        <p>Make a folder for the project with the API inside it, and install three packages:</p>
        <CodeBlock lang="bash" code={CODE_SETUP_PY} />
        <p>
          Create <code>main.py</code>. The model is ordinary Pydantic, except that it extends{" "}
          <code>ValidonceModel</code> and lists its cross-field rules in <code>__rules__</code>:
        </p>
        <CodeBlock lang="python" file="api/main.py" code={CODE_MAIN_PY} />
        <p>Two rules, written as data rather than code:</p>
        <ul>
          <li>
            <code>when(F.plan == &quot;pro&quot;).require(F.company)</code>: Company is required when the plan is Pro.
          </li>
          <li>
            <code>F.end.ge(F.start)</code>: the end date is on or after the start date. It&rsquo;s skipped while End is
            empty.
          </li>
        </ul>
        <p>
          Each rule has a message <code>key</code>, not a sentence. The browser decides the wording, so you can
          translate it without touching the server. <code>separate_input_output_schemas=False</code>{" "}keeps one{" "}
          <code>Signup</code>{" "}schema in the OpenAPI document instead of two.
        </p>
        <p>Start the server:</p>
        <CodeBlock lang="bash" code={CODE_RUN_PY} />
        <p>
          If something else already uses port 8000, pick another port here and use the same one in the proxy in
          step 3.
        </p>

        <h2>Step 2: check the server</h2>
        <p>Send a Pro sign-up with no company:</p>
        <CodeBlock lang="bash" code={CODE_CURL} />
        <p>
          FastAPI answers 422, and the error sits on <code>company</code>, the field that needs fixing:
        </p>
        <CodeBlock lang="json" code={CODE_422} />
        <p>
          Now open <code>http://localhost:8000/openapi.json</code>{" "}and find <code>Signup</code>. Next to the usual
          JSON Schema there&rsquo;s an <code>x-validonce</code>{" "}block. That&rsquo;s your two rules, as data any client
          can read:
        </p>
        <CodeBlock lang="json" code={CODE_OPENAPI} />

        <h2>Step 3: create the React app</h2>
        <p>From the project folder, create a Vite app next to the API and install the form libraries:</p>
        <CodeBlock lang="bash" code={CODE_SETUP_JS} />
        <p>
          Replace <code>vite.config.ts</code>. The proxy sends <code>/api</code>{" "}to FastAPI, so the browser sees one
          origin and you don&rsquo;t need CORS while you develop:
        </p>
        <CodeBlock lang="ts" file="web/vite.config.ts" code={CODE_VITE} />

        <h2>Step 4: build the form</h2>
        <p>Replace <code>src/App.tsx</code>:</p>
        <CodeBlock lang="tsx" file="web/src/App.tsx" code={CODE_APP} />
        <p>
          And replace <code>src/index.css</code>{" "}with a few lines, so each field sits on its own row with its error
          under it:
        </p>
        <CodeBlock lang="css" file="web/src/index.css" code={CODE_CSS} />
        <p>What each piece does:</p>
        <ul>
          <li>
            <code>rulesFromOpenApi</code>{" "}reads the <code>x-validonce</code>{" "}block for <code>Signup</code>{" "}out of the
            document FastAPI serves.
          </li>
          <li>
            <code>withRules</code>{" "}attaches those rules to an ordinary Zod schema. react-hook-form and{" "}
            <code>zodResolver</code>{" "}work as usual; they don&rsquo;t know anything changed.
          </li>
          <li>
            <code>registerDeps</code>{" "}tells react-hook-form which fields depend on each other, so switching Plan to
            Pro re-checks Company straight away.
          </li>
          <li>
            <code>issuesFromResponse</code>{" "}and <code>fieldErrorsFromIssues</code>{" "}turn FastAPI&rsquo;s 422 back into
            field errors with the same messages. A client can be out of date or skip its checks, so the server stays
            the authority.
          </li>
        </ul>
        <p>
          Notice what isn&rsquo;t there: no <code>superRefine</code>, and no copy of the Pro rule. The base schema only
          holds checks on single fields.
        </p>

        <h2>Step 5: try it</h2>
        <p>With FastAPI still running, start the React app and open the address Vite prints:</p>
        <CodeBlock lang="bash" code={CODE_RUN_JS} />
        <ul>
          <li>Choose Pro. &ldquo;Company is required on the Pro plan&rdquo; appears under Company before you submit.</li>
          <li>Type a company. The error clears.</li>
          <li>Pick an end date before the start date. The end date error appears.</li>
        </ul>
        <p>
          Those checks ran in the browser, from rules the browser has never seen written in TypeScript.
        </p>

        <h2>Step 6: change a rule in Python</h2>
        <p>
          This is the payoff. Say the business now wants an end date on every Pro sign-up. Add one line to{" "}
          <code>__rules__</code>{" "}in <code>main.py</code>:
        </p>
        <CodeBlock lang="python" file="api/main.py" code={CODE_NEW_RULE_PY} />
        <p>Give the new key some words in <code>App.tsx</code>:</p>
        <CodeBlock lang="ts" file="web/src/App.tsx" code={CODE_NEW_RULE_TS} />
        <p>
          Uvicorn reloads on save. Reload the page and choose Pro: the form now asks for an end date too. You
          didn&rsquo;t touch the schema or the form, only the server&rsquo;s rule and a sentence for the user. Leave the
          message out and the form falls back to a generic &ldquo;This field is required.&rdquo;
        </p>

        <h2>Step 7 (optional): catch tabs running old rules</h2>
        <p>
          The form loads the rules when the page opens. A tab left open over lunch keeps checking the old ones. The
          server still rejects bad input, but the user sees an error their form never showed them.
        </p>
        <p>
          validonce 0.6 can catch that. The client sends a hash of the rules it checked with, and the server compares it
          with its own. In enforce mode it answers 412 with the current rules, and the form swaps them in without losing
          what the user typed:
        </p>
        <CodeBlock lang="python" file="api/main.py" code={CODE_ENFORCE_PY} />
        <p>
          The browser half is a few lines with <code>liveRules</code>{" "}and <code>recoverStaleRules</code>; the{" "}
          <a href={t(`${DOCS}/docs/keeping-clients-current`, "inline")}>keeping clients current</a>{" "}guide walks through it, and
          the playground&rsquo;s &ldquo;Simulate a rule change&rdquo; button shows it end to end.
        </p>

        <h2>What stays in Python</h2>
        <p>
          The rule format is small on purpose. There are five kinds: <code>required_when</code>,{" "}
          <code>compare</code>, <code>at_least_one_of</code>, <code>exactly_one_of</code>{" "}and{" "}
          <code>all_or_none</code>. Arithmetic between fields, comparisons against &ldquo;now&rdquo;, and anything that
          calls a database (&ldquo;this email is already registered&rdquo;) stay in your own Pydantic validators on the
          server. A rule can also be marked <code>server_only=True</code>{" "}when the browser shouldn&rsquo;t run it.
        </p>

        <h2>Already have model validators?</h2>
        <p>
          You don&rsquo;t have to move them by hand. The validonce Claude Code plugin reads your{" "}
          <code>@model_validator</code>s, drafts the matching rules, and then runs your old validator and the new rules
          side by side on generated inputs to show they agree. See{" "}
          <a href={t(`${DOCS}/docs/agentic-migration`, "inline")}>migrating with an agent</a>.
        </p>

        <h2>Next steps</h2>
        <ul>
          <li>
            <a href={t(PLAYGROUND, "try")}>The playground</a>: this FastAPI backend with React, Angular, Vue or a plain HTML form.
          </li>
          <li>
            <a href={t(`${DOCS}/docs/getting-started-fastapi`, "try")}>Getting started with FastAPI</a>{" "}and the{" "}
            <a href={t(`${DOCS}/docs/client-react`, "try")}>React guide</a>, including the gotchas.
          </li>
          <li>
            The same rules work from ASP.NET Core, Fastify, NestJS, Go and Spring Boot. The{" "}
            <Link href="/writing/fluentvalidation-rules-once-in-react">FluentValidation version</Link>{" "}of this story
            was a C# Advent post.
          </li>
          <li>
            If this saved you a copy of your rules, please <a href={REPO} data-umami-event={GITHUB_EVENT} data-umami-event-post="fastapi-react-shared-validation-rules" data-umami-event-spot="try">star validonce on GitHub</a>. It helps other
            developers find it.
          </li>
        </ul>
        <p>
          validonce is Apache-2.0, on PyPI and npm as <code>validonce</code>. Issues and ideas are welcome on{" "}
          <a href={REPO} data-umami-event={GITHUB_EVENT} data-umami-event-post="fastapi-react-shared-validation-rules" data-umami-event-spot="try">GitHub</a>.
        </p>

        <div className="article-foot">
          <div className="row">
            <a href={t(PLAYGROUND, "foot")}><Icon name="play" />Open the playground<Icon name="external" size={13} className="ext" /></a>
            <a href={REPO} data-umami-event={GITHUB_EVENT} data-umami-event-post="fastapi-react-shared-validation-rules" data-umami-event-spot="foot"><Icon name="github" />validonce on GitHub<Icon name="external" size={13} className="ext" /></a>
            <Link href="/writing"><Icon name="article" />More writing</Link>
          </div>
        </div>
      </article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }} />
    </div>
  );
}
