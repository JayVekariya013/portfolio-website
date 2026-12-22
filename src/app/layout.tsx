import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import { site } from "@/lib/site";
import "./globals.css";

const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
});

/** Every page must be complete at build time. The build fails if one is not. */
export const ensureStatic = "navigation";

export const metadata: Metadata = {
  title: `${site.name}, ${site.role}`,
  description: `${site.role} in ${site.place}.`,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={archivo.variable}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
