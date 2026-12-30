import type { Metadata } from "next";
import { getCurrentMember } from "@/lib/auth";
import { Shell } from "@/components/Shell";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Guidelines · Burnham Club",
  description: "Burnham Club Forum Guidelines",
};

export default async function GuidelinesPage() {
  const member = await getCurrentMember();

  return (
    <Shell member={member} pageLabel="guidelines">
      <article className="guidelines-page">
        <h1>Burnham Club Forum Guidelines</h1>

        <p>
          This forum and its guidelines are inspired by{" "}
          <a
            href="https://news.ycombinator.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="accent-link"
          >
            Hacker News
          </a>{" "}
          and its{" "}
          <a
            href="https://news.ycombinator.com/newsguidelines.html"
            target="_blank"
            rel="noopener noreferrer"
            className="accent-link"
          >
            guidelines
          </a>
          . The simple design language and text-only style is intentionally
          chosen in an age of distraction and AI slop. Be inspired to write and
          share thoughtfully with fellow Burnham Club members on mutual topics
          of interest.
        </p>

        <h2>What to Submit</h2>

        <p>
          <strong>On-Topic:</strong> Anything that Chicago builders would find
          interesting. That includes startup news, dev questions, Burnham Club
          discussion, and your own field notes from building. It also includes
          city goings-on, local coverage, and interesting stories about
          Chicagoland or surrounding areas.
        </p>

        <p>
          <strong>Off-Topic:</strong> Most stories about politics, or crime, or
          sports, or celebrities, unless they&apos;re related in some way to the
          city or company building.
        </p>

        <h2>In Submissions</h2>

        <p>
          Please don&apos;t do things to make titles stand out, like using
          uppercase or exclamation points, or saying how great an article is.
        </p>

        <p>
          Please submit the original source. If a post reports on something
          found on another site, submit the latter.
        </p>

        <p>
          Please don&apos;t use the forum primarily for self-promotion.
          It&apos;s ok to post your own stuff part of the time, but the primary
          use of the site should be for curiosity and collaboration.
        </p>

        <p>
          Please don&apos;t put AI-generated text in Burnham Club posts. Write
          your text yourself—the forum is for sharing between humans.
        </p>

        <p>
          If the title includes the name of the site, please take it out,
          because the site name will be displayed after the link.
        </p>

        <p>
          Please don&apos;t delete and repost. Deletion is for things that
          shouldn&apos;t have been submitted in the first place.
        </p>

        <h2>In Comments</h2>

        <p>
          Be kind. Don&apos;t be snarky. Converse curiously; don&apos;t
          cross-examine. Edit out swipes.
        </p>

        <p>
          Comments should get more thoughtful and substantive, not less, as a
          topic gets more divisive.
        </p>

        <p>
          When disagreeing, reply to the argument instead of calling names.
          &ldquo;That is idiotic; 1 + 1 is 2, not 3&rdquo; can be shortened to
          &ldquo;1 + 1 is 2, not 3.&rdquo;
        </p>

        <p>
          Don&apos;t be curmudgeonly. Thoughtful criticism is fine, but please
          don&apos;t be rigidly or generically negative.
        </p>

        <p>
          Don&apos;t post generated text or AI-edited text. Burnham Club is for
          conversation between humans.
        </p>

        <p>
          Please don&apos;t fulminate. Please don&apos;t sneer, including at the
          rest of the community.
        </p>

        <p>
          Please respond to the strongest plausible interpretation of what
          someone says, not a weaker one that&apos;s easier to criticize. Assume
          good faith.
        </p>
      </article>
    </Shell>
  );
}
