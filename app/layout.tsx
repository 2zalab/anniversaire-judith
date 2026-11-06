import type { Metadata, Viewport } from "next";
import { Great_Vibes, Playfair_Display, Lora } from "next/font/google";
import "./globals.css";

const script = Great_Vibes({ weight: "400", subsets: ["latin"], variable: "--font-script" });
const serif = Playfair_Display({ subsets: ["latin"], variable: "--font-serif", weight: ["500", "700", "900"] });
const body = Lora({ subsets: ["latin"], variable: "--font-body", style: ["normal", "italic"] });

const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Joyeux Anniversaire Judith ✨",
  description: "Une petite surprise pour Judith, le 7 novembre 2026 — de la part de Touza Isaac.",
  openGraph: {
    title: "Judith, une surprise t'attend ✨",
    description: "Clique pour découvrir ta surprise d'anniversaire 🎂",
    images: ["/images/poster-fr.webp"],
  },
};

export const viewport: Viewport = { themeColor: "#0b1230" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${script.variable} ${serif.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
