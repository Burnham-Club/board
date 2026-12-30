import type { Metadata } from "next";
import { NEWS_HOST, NEWS_ORIGIN } from "@/lib/routing";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Burnham Club",
  description: "Burnham Club",
};

export default function LandingPage() {
  return (
    <main className="landing-blank">
      <a href={NEWS_ORIGIN} className="accent-link">
        {NEWS_HOST}
      </a>
    </main>
  );
}
