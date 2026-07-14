import type { Metadata } from "next";
import "./globals.css";
import { fallbackSiteSettings } from "@/lib/site-settings";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: fallbackSiteSettings.defaultSeoTitle,
    template: "%s | Sienwys"
  },
  description: fallbackSiteSettings.defaultSeoDescription,
  openGraph: {
    type: "website",
    title: fallbackSiteSettings.companyName,
    description: fallbackSiteSettings.shortBrandStatement,
    images: [fallbackSiteSettings.defaultOgImage]
  },
  twitter: {
    card: "summary_large_image"
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  return (
    <html lang="en">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              name: fallbackSiteSettings.companyName,
              url: siteUrl,
              logo: `${siteUrl}${fallbackSiteSettings.defaultOgImage}`,
              sameAs: []
            })
          }}
        />
        {children}
      </body>
    </html>
  );
}
