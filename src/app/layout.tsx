import type { Metadata, Viewport } from "next";
import { Barlow_Condensed, Zen_Kaku_Gothic_New } from "next/font/google";
import "./globals.css";

// Japanese text face: calm, slightly humanist gothic that stays legible at small sizes.
const zenKaku = Zen_Kaku_Gothic_New({
  weight: ["500", "700", "900"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-text",
});

// Numeral face: narrow figures so times and amounts fit inside calendar cells.
const barlowCondensed = Barlow_Condensed({
  weight: ["500", "600", "700"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-figure",
});

export const metadata: Metadata = {
  title: "シフト管理",
  description: "パン屋さんのための、シンプルで使いやすいシフト管理アプリ",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "シフト管理",
  },
};

export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#eceef4" },
    { media: "(prefers-color-scheme: dark)", color: "#14162f" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" className={`${zenKaku.variable} ${barlowCondensed.variable}`}>
      <body>{children}</body>
    </html>
  );
}
