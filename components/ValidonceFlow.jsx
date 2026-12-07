// The validonce flow for the writing posts, in the README diagram's design (validonce repo,
// assets/diagram/how-it-works.png, v3 from Claude Design): same palette, card shapes, numbered
// mono headings and dashed orange return line. Built in HTML so it stays sharp and stacks on phones.
// Top strip: the problem in production (two hand-kept copies). Below: the flow with validonce.
// Styles: .vf-* in app/writing/writing.css.
import { inter } from "@/lib/fonts";

export default function ValidonceFlow() {
  return (
    <figure
      className={`vf ${inter.variable}`}
      aria-label="Before: the server rule in C# and a hand-copied TypeScript rule in the frontend drift apart after the next change. With validonce: rules written in C# with FluentValidation travel as data in the OpenAPI document to every frontend. The server still enforces every request: a broken rule returns 422 mapped back onto each field, and a form running out-of-date rules gets 412 and swaps in the current set."
    >
      <div className="vf-before">
        <div className="vf-h vf-h-before">Today · two copies</div>
        <div className="vf-before-row">
          <div className="vf-card vf-server">
            <b>Server</b> · C#
            <code>.When(x =&gt; x.Plan == &quot;pro&quot;)</code>
          </div>
          <div className="vf-drift" aria-hidden="true"><span>drifts after the next change</span></div>
          <div className="vf-card vf-copy">
            <b>Frontend</b> · copied by hand
            <code>if (v.plan === &quot;pro&quot; &amp;&amp; …)</code>
          </div>
        </div>
      </div>

      <div className="vf-flow">
        <div className="vf-col">
          <div className="vf-h vf-h-server">01 · Server rules</div>
          <div className="vf-card vf-server">
            <b>C#</b> · FluentValidation
            <code>RequiredWhen, Compare</code>
          </div>
          <div className="vf-card vf-server vf-more">
            Also FastAPI, Fastify, NestJS, Go and Spring Boot
          </div>
        </div>
        <div className="vf-arrow vf-arrow-server" aria-hidden="true" />
        <div className="vf-col">
          <div className="vf-h vf-h-data">02 · OpenAPI document</div>
          <div className="vf-card vf-data">
            <b className="vf-big">The rules travel as data</b>
            <code>components.schemas.Signup</code>
            <span className="vf-pill">&quot;x-validonce&quot;: [ … ]</span>
          </div>
        </div>
        <div className="vf-arrow vf-arrow-data" aria-hidden="true" />
        <div className="vf-col">
          <div className="vf-h vf-h-client">03 · Every frontend</div>
          <div className="vf-card vf-client">
            <b className="vf-big">validonce runtime</b>
            <span className="vf-item"><b>React</b><code>react-hook-form, TanStack Form</code></span>
            <span className="vf-item"><b>React Native</b><code>Expo</code></span>
            <span className="vf-item"><b>Angular</b><code>Signal / Reactive Forms</code></span>
            <span className="vf-item"><b>Vue</b><code>VeeValidate</code></span>
            <span className="vf-item"><b>Web components</b><code>validonce/dom</code></span>
          </div>
        </div>
      </div>

      <div className="vf-enforce">
        <div className="vf-card vf-gate">
          <b>The server always enforces</b> every request
        </div>
        <div className="vf-returns">
          <div className="vf-return vf-422"><span>422 · broken rule, mapped back onto each field</span></div>
          <div className="vf-return vf-412"><span>412 · out-of-date rules, the form swaps in the current set</span></div>
        </div>
      </div>
    </figure>
  );
}
