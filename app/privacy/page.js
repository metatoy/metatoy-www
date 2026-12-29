import LegalDoc from "@/components/LegalDoc";
import { SITE, pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Privacy",
  description: "What Metatoy LLC collects on metatoy.com and in Metatoy Publish, and how to have it deleted.",
  path: "/privacy",
});

const MAIL = <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>;

export default function PrivacyPage() {
  return (
    <LegalDoc
      title="Privacy"
      dek="What Metatoy LLC collects on this website and in Metatoy Publish, and how to have it deleted."
      effective="2026-12-29"
      effectiveText="December 29, 2026"
    >
      <p>Metatoy LLC (“Metatoy”, “we”) is a software studio in Minnesota. This policy covers metatoy.com and Metatoy Publish. Our other products, such as Sorb, woords and TattleTown, have their own policies on their own sites.</p>

      <h2>This website</h2>
      <ul>
        <li><b>Contact form.</b> If you write to us, we receive your name, email address and message by email. We use them only to reply.</li>
        <li><b>Spam check.</b> The contact form uses Cloudflare Turnstile, which receives your IP address to check that you are a person.</li>
        <li><b>Analytics.</b> We use Google Analytics, which sets cookies, and our own Umami analytics, which does not. Both tell us which pages are read and roughly where visitors come from.</li>
        <li><b>Hosting.</b> The site runs on Hetzner servers behind Cloudflare. Both handle your IP address to deliver the page.</li>
      </ul>

      <h2>Metatoy Publish</h2>
      <p>Metatoy Publish is the tool we use to publish our own content to social media accounts. It isn’t open for public sign-up. It works with an account only after the account’s owner connects it, by signing in on the platform or by giving us an access key for it. For a connected account, it stores:</p>
      <ul>
        <li>the account’s ID, name and handle</li>
        <li>the access tokens or keys that let it post, which are encrypted</li>
        <li>the posts, images and videos prepared for that account, and whether each one was published</li>
      </ul>
      <p>To show which account is which, Metatoy Publish also reads a connected account’s profile picture. It keeps the picture only in memory, for up to 24 hours.</p>
      <p>We use this only to publish to the connected account, to keep a record of what was published, and to see how posts do. We store how many followers an account has, but not who they are.</p>

      <h3>Statistics</h3>
      <p>For connected accounts we may also read the account’s own posts and their public counts, such as likes, replies, shares and views, and the number of followers. We keep each post’s date and link, for some platforms its first 140 characters, and daily readings of these counts, to see how our posts do. We don’t collect who liked, commented or follows.</p>
      <p>When an account is disconnected, we delete this within about a day. Instagram, Facebook and Threads statistics are kept for up to 730 days.</p>

      <h3>YouTube and Google</h3>
      <p>Metatoy Publish uses YouTube API Services to upload videos to a connected channel and to read that channel’s name, the status of those uploads, its videos with their views, likes and number of comments, and its number of subscribers. Data that YouTube no longer confirms is deleted within 30 days. The <a href="https://policies.google.com/privacy">Google Privacy Policy</a> applies to that data. You can remove our access at any time in your <a href="https://myaccount.google.com/connections">Google Account settings</a>. We use information received from Google APIs only to provide publishing and these statistics, and our use follows the <a href="https://developers.google.com/terms/api-services-user-data-policy">Google API Services User Data Policy</a>, including its Limited Use requirements.</p>

      <h3>Pinterest</h3>
      <p>Metatoy Publish uses the Pinterest API to publish Pins to a connected Pinterest account. It reads the account’s ID and username, to show which account is connected, and its public boards, so that we can choose where a Pin goes. We read the list of boards from Pinterest each time and don’t store the boards’ names. We store the ID of the board chosen for a post, and the ID and link of each Pin we publish. To publish images, we give Pinterest a web address where it can fetch them.</p>
      <p>We don’t read an account’s followers, secret boards or messages, and we don’t sell information from Pinterest or use it for advertising. The <a href="https://policy.pinterest.com/en/privacy-policy">Pinterest Privacy Policy</a> applies to what Pinterest does with the data. You can review connected apps in the Security section of your Pinterest account settings.</p>

      <h3>Public conversations</h3>
      <p>Metatoy Publish can also look for public conversations about topics we work on, such as threads on Hacker News, so that a person here can join in. It may store the link, title, a short excerpt and the author’s public name.</p>

      <h3 id="data-deletion">Disconnecting and deleting</h3>
      <p>You can disconnect a Facebook, Instagram, Threads, YouTube, TikTok, LinkedIn, X, Pinterest or other account at any time, in the platform’s own settings or by asking us. When an account is disconnected in Metatoy Publish, its tokens are deleted. To have the rest of an account’s data deleted, email {MAIL} from an address we can match to the account, or include its handle. We’ll delete it within 30 days and tell you when it’s done.</p>

      <h2>Sharing</h2>
      <p>We don’t sell personal information. We share it only with the services named above, with the social platform an account belongs to when we publish there, and when the law requires it.</p>

      <h2>Keeping and deleting</h2>
      <p>We keep messages and publishing records for as long as we need them for the purposes above. To see, correct or delete information about you, email {MAIL}.</p>

      <h2>Changes</h2>
      <p>If this policy changes, we’ll update this page and the date at the top.</p>
    </LegalDoc>
  );
}
