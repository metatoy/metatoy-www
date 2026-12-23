import "../app/writing/writing.css";
import Link from "next/link";
import { archivo, newsreader, mono } from "@/lib/fonts";

// Shell for the studio's plain-text legal pages (/privacy, /terms); same type system as Writing.
export default function LegalDoc({ title, dek, effective, effectiveText, children }) {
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
      <main className="article">
        <div className="article-head">
          <h1>{title}</h1>
          <p className="dek">{dek}</p>
          <div className="byline"><b>Metatoy LLC</b><time dateTime={effective}>Effective {effectiveText}</time></div>
        </div>
        {children}
        <div className="article-foot">
          <div className="row">
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
            <Link href="/#contact">Contact</Link>
          </div>
        </div>
      </main>
    </div>
  );
}
