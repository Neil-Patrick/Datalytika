import type { Metadata, Viewport } from "next";
import { Barlow_Condensed, JetBrains_Mono, Manrope } from "next/font/google";
import { InlineScript } from "@/components/InlineScript";
import { IntroLoader } from "@/components/intro/IntroLoader";
import { introInitScript } from "@/lib/intro";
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

export const metadata: Metadata = {
  title: "Datassentials",
  description:
    "Check a dataset in your browser: profile it and see whether it fits your needs. Nothing is uploaded or stored.",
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
