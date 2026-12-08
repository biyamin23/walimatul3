import type { Metadata } from "next";
import {
  Amiri,
  Bodoni_Moda,
  Cormorant_Garamond,
  EB_Garamond,
  Fraunces,
  Italianno,
  Jost,
  Marcellus,
  Pinyon_Script,
  Spectral,
} from "next/font/google";
import "./globals.css";

// Every font in lib/templates/fonts.ts FONT_CHOICES, exposed as its cssVar.
// next/font cannot load fonts chosen at runtime, so all are loaded here.
const cormorantGaramond = Cormorant_Garamond({
  variable: "--font-cormorant-garamond",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});
const pinyonScript = Pinyon_Script({
  variable: "--font-pinyon-script",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});
const italianno = Italianno({
  variable: "--font-italianno",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});
const amiri = Amiri({
  variable: "--font-amiri",
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
});
const marcellus = Marcellus({
  variable: "--font-marcellus",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});
const bodoniModa = Bodoni_Moda({
  variable: "--font-bodoni-moda",
  subsets: ["latin"],
  display: "swap",
});
const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  display: "swap",
});
const ebGaramond = EB_Garamond({
  variable: "--font-eb-garamond",
  subsets: ["latin"],
  display: "swap",
});
const jost = Jost({
  variable: "--font-jost",
  subsets: ["latin"],
  display: "swap",
});
const spectral = Spectral({
  variable: "--font-spectral",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const fontVariables = [
  cormorantGaramond,
  pinyonScript,
  italianno,
  amiri,
  marcellus,
  bodoniModa,
  fraunces,
  ebGaramond,
  jost,
  spectral,
]
  .map((f) => f.variable)
  .join(" ");

export const metadata: Metadata = {
  title: "walimatul.my — Kad Kahwin Digital",
  description: "Kad kahwin digital yang cantik, mudah dikongsi di WhatsApp.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ms" className={`${fontVariables} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
