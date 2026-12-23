import LegalDoc from "@/components/LegalDoc";
import { SITE, pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Terms",
  description: "The terms for using metatoy.com and Metatoy Publish.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <LegalDoc
      title="Terms"
      dek="The terms for using metatoy.com and Metatoy Publish."
      effective="2026-12-23"
      effectiveText="December 23, 2026"
    >
      <p>These terms are between you and Metatoy LLC (“Metatoy”, “we”), a software studio in Minnesota. Our other products and our open-source projects have their own terms and licenses.</p>

      <h2>This website</h2>
      <p>You’re welcome to read, link to and share this site. The Metatoy name, logo and site content belong to Metatoy LLC unless a page says otherwise. Please don’t disrupt the site or try to get into parts of it that aren’t public.</p>

      <h2>Metatoy Publish</h2>
      <p>Metatoy Publish is our own publishing tool and isn’t open for public sign-up. If you connect a social media account to it:</p>
      <ul>
        <li>you confirm that you own the account or are allowed to manage it</li>
        <li>you allow us to publish the content prepared for that account</li>
        <li>the content must be yours to publish, and must follow the law and the platform’s own rules</li>
        <li>you can disconnect the account at any time</li>
        <li>if it’s a YouTube channel, you also agree to the <a href="https://www.youtube.com/t/terms">YouTube Terms of Service</a></li>
      </ul>
      <p>Social platforms are run by other companies. They can change, limit or remove access, and we can’t promise that every post will be published.</p>

      <h2>No warranty</h2>
      <p>The site and Metatoy Publish are provided as they are, without warranties of any kind. As far as the law allows, Metatoy LLC isn’t liable for indirect or consequential losses from using them.</p>

      <h2>Governing law</h2>
      <p>These terms are governed by the laws of Minnesota, USA.</p>

      <h2>Contact</h2>
      <p>Questions about these terms: <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>.</p>
    </LegalDoc>
  );
}
