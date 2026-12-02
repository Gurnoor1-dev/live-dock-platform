import type { Metadata } from "next";
import "./globals.css";
import "maplibre-gl/dist/maplibre-gl.css";

const brandName = process.env.NEXT_PUBLIC_BRAND_NAME || "Virtual Blue";
const brandTagline = process.env.NEXT_PUBLIC_BRAND_TAGLINE || "Fleet Operations";

export const metadata: Metadata = {
  title: { default: `${brandName} | ${brandTagline}`, template: `%s | ${brandName}` },
  description: `${brandName} ${brandTagline.toLowerCase()}, schedules and pilot flight bag.`,
  applicationName: brandName
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" suppressHydrationWarning><body>{children}</body></html>;
}
