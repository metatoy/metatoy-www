import "./writing.css";
import Link from "next/link";
import { archivo, newsreader, mono } from "@/lib/fonts";
import { pageMetadata } from "@/lib/site";
import { LISTED_POSTS } from "./posts";

export const metadata = pageMetadata({
  title: "Writing",
  description: "Notes from the workshop: how the tools, toys and open-source libraries get built.",
  path: "/writing",
});

export default function WritingIndex() {
  return (
    <div className={`mt-writing ${archivo.variable} ${newsreader.variable} ${mono.variable}`}>
      <header className="nav">
        <div className="wrap">
          <Link className="logo" href="/">
            <img src="/brand/metatoy-mark.svg" alt="Metatoy" width="30" height="30" style={{ borderRadius: "6px", display: "block" }} />
            metatoy
          </Link>
          <Link className="nav-back" href="/">← Home</Link>
        </div>
      </header>

      <div className="index">
        <div className="lbl" style={{ marginBottom: "18px" }}>Writing</div>
        <h1>Notes from the workshop</h1>
        {LISTED_POSTS.map((p) => (
          <div className="entry" key={p.slug}>
            <time dateTime={p.date}>{p.dateText}</time>
            <h2><Link href={`/writing/${p.slug}`}>{p.title}</Link></h2>
            <p>{p.dek}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
