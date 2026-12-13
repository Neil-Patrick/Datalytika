import type { Metadata, Viewport } from "next";
import { Barlow_Condensed, JetBrains_Mono, Manrope } from "next/font/google";
import { InlineScript } from "@/components/InlineScript";
import { IntroLoader } from "@/components/intro/IntroLoader";
import { copy } from "@/content/copy";
import { introInitScript } from "@/lib/intro";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

/*
 * next/font downloads these at build time and serves them from this site,
 * so the browser never contacts Google. The CSS variables feed the
 * --font-* tokens in globals.css.
 */
const display = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-barlow-condensed",
});

const sans = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
});

// Only dataset values use it, and they show after a file is analyzed, so it
// isn't preloaded: the browser fetches it when the results first need it.
const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  preload: false,
});

const { meta } = copy;

/*
 * Search and link-preview metadata. Relative URLs resolve against SITE_URL
 * (src/lib/site.ts). The share image and Apple icon are the
 * opengraph-image.png and apple-icon.png files in this folder.
 */
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: meta.title,
  description: meta.description,
  applicationName: meta.name,
  authors: [{ name: meta.author }],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: meta.name,
    title: meta.title,
    description: meta.description,
    url: "/",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: meta.title,
    description: meta.description,
  },
  robots: { index: true, follow: true },
  // Google Search Console ownership check for the datassentials.vercel.app property
  // (the address before the rename to Datalytika). Public by
  // design (it only proves ownership); keep it, as Google rechecks it.
  verification: { google: "nmYI-9ATTLOTQRgr8Y8hda8t5h2gI-rn1z7R1mdyfys" },
};

export const viewport: Viewport = {
  colorScheme: "light",
  themeColor: "#fafafa",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // The loading screen's script may set data-intro before React hydrates.
    <html lang="en" className={`${display.variable} ${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        {/* Decides whether the loading screen plays, before first paint (src/lib/intro.ts). */}
        <InlineScript html={introInitScript} />
      </head>
      <body className="relative isolate min-h-dvh font-sans antialiased">
        {/* Hidden unless the <head> script turned it on. */}
        <IntroLoader />
        {children}
      </body>
    </html>
  );
}
