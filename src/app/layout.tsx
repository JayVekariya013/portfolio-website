import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import { Contact } from "@/components/contact";
import { ExceptOn } from "@/components/except-on";
import { SiteHeader } from "@/components/site-header";
import { baseUrl, site } from "@/lib/site";
import "./globals.css";

const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  adjustFontFallback: false, // globals.css has a fallback for each width.
});

/** Every page must be complete at build time. The build fails if one is not. */
export const ensureStatic = "navigation";

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: {
    default: `${site.name}, ${site.role}`,
    template: `%s | ${site.name}`,
  },
  openGraph: {
    siteName: site.name,
    type: "website",
    locale: "en_IN",
    url: "./", // The address of each page. WhatsApp needs it for a preview.
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#ffffff" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={archivo.variable}>
      <body className="font-sans antialiased">
        <a
          href="#content"
          className="absolute -top-20 left-4 z-10 bg-white px-4 py-3 focus:top-2"
        >
          Skip to the content
        </a>
        <SiteHeader />
        <main id="content" tabIndex={-1} className="outline-none">
          {children}
        </main>
        {/* The hire page has its own ending. */}
        <ExceptOn path="/hire">
          <Contact />
        </ExceptOn>
        {/* The script it loads only exists on Vercel. */}
        {process.env.VERCEL ? <Analytics /> : null}
      </body>
    </html>
  );
}
