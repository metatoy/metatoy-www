import { codeToHtml } from "shiki";
import CopyButton from "./CopyButton";

// A code sample: a title bar (language, optional file name, copy button) over the code.
// Highlighting runs at build time with Shiki (the grammars VS Code uses), so the page ships
// colored HTML and no highlighting JavaScript; only the copy button runs in the browser.
// Styles: app/codeblock.css.

const LABEL = {
  csharp: "C#",
  ts: "TypeScript",
  tsx: "TSX",
  js: "JavaScript",
  json: "JSON",
  css: "CSS",
  python: "Python",
  shell: "Terminal",
  bash: "Terminal",
};

// Shiki writes the theme's background on <pre>; the block's own background replaces it.
// Long lines wrap rather than scroll: each line carries its indent (--i), and the CSS hangs
// a wrapped continuation 2ch past that indent, so the code's structure stays readable.
function blockTransformer(text) {
  const lines = text.split("\n");
  return {
    pre(node) {
      delete node.properties.style;
      node.properties.class = "cb-pre";
    },
    line(node, n) {
      const indent = (lines[n - 1] || "").match(/^ */)[0].length;
      node.properties.style = `--i:${indent + 2}ch`;
    },
  };
}

export default async function CodeBlock({ code, lang = "ts", file }) {
  const text = code.replace(/\n+$/, "");
  const highlighted = await codeToHtml(text, { lang, theme: "github-dark", transformers: [blockTransformer(text)] });
  // Lines are display:block, so the newlines between them would add blank lines under pre-wrap.
  const html = highlighted.replace(/<\/span>\n<span class="line"/g, '</span><span class="line"');
  return (
    <figure className="cb">
      <div className="cb-bar">
        <span className="cb-lang">{LABEL[lang] || lang}</span>
        {file ? <span className="cb-file">{file}</span> : null}
        <CopyButton text={text} />
      </div>
      {/* Shiki's output: escaped code wrapped in color spans, built from our own source strings. */}
      <div className="cb-body" dangerouslySetInnerHTML={{ __html: html }} />
    </figure>
  );
}
