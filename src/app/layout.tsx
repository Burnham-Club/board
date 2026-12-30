import type { Metadata } from "next";
import Script from "next/script";
import { NEWS_ORIGIN } from "@/lib/routing";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(NEWS_ORIGIN),
  title: "Burnham Club",
  description: "Burnham Club board",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cfAnalyticsToken = process.env.CF_WEB_ANALYTICS_TOKEN?.trim();

  return (
    <html lang="en">
      <body>
        {children}
        {cfAnalyticsToken && (
          <Script
            src="https://static.cloudflareinsights.com/beacon.min.js"
            data-cf-beacon={JSON.stringify({ token: cfAnalyticsToken })}
            strategy="afterInteractive"
          />
        )}
      </body>
    </html>
  );
}
