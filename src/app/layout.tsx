import type { Viewport } from "next";
import localFont from "next/font/local";
import { buildMetadata } from "./(main)/lib/metadata";
import Analytics from "@/components/Analytics";
import OpenInApp from "@/components/OpenInApp";
import { ConfirmationDialog } from "@/components/Confirmation";

export const metadata = buildMetadata("en");

const theSeasons = localFont({
  variable: "--font-the-seasons",
  display: "swap",
  fallback: [], // Fallbacks are handled in css
  preload: true,
  src: [
    {
      path: "./the-seasons/TheSeasons-Regular.ttf",
      weight: "400",
      style: "normal",
    },
    {
      path: "./the-seasons/TheSeasons-Bold.ttf",
      weight: "700",
      style: "normal",
    },
  ],
});

const theSeasonsTemp = localFont({
  variable: "--font-season",
  preload: false,
  display: "swap",
  fallback: [], // Fallbacks are handled in css
  src: [
    {
      path: "./the-seasons/TheSeasons-Light.ttf",
      weight: "300",
      style: "normal",
    },
    {
      path: "./the-seasons/TheSeasons-LightItalic.ttf",
      weight: "300",
      style: "italic",
    },
    {
      path: "./the-seasons/TheSeasons-Italic.ttf",
      weight: "400",
      style: "italic",
    },
    {
      path: "./the-seasons/TheSeasons-BoldItalic.ttf",
      weight: "700",
      style: "italic",
    },
  ],
});

const manrope = localFont({
  variable: "--font-manrope",
  display: "swap",
  preload: false,
  src: [
    { path: "./fonts/manrope_regular.ttf", weight: "400", style: "normal" },
    { path: "./fonts/manrope_medium.ttf", weight: "500", style: "normal" },
    { path: "./fonts/manrope_semibold.ttf", weight: "600", style: "normal" },
    { path: "./fonts/manrope_bold.ttf", weight: "700", style: "normal" },
  ],
});

const devanagari = localFont({
  variable: "--font-deva",
  display: "swap",
  preload: false,
  src: [
    { path: "./fonts/noto_sans_devanagari_regular.ttf", weight: "400", style: "normal" },
    { path: "./fonts/noto_sans_devanagari_medium.ttf", weight: "500", style: "normal" },
    { path: "./fonts/noto_sans_devanagari_semibold.ttf", weight: "600", style: "normal" },
    { path: "./fonts/noto_sans_devanagari_bold.ttf", weight: "700", style: "normal" },
  ],
});

const devanagariSerif = localFont({
  variable: "--font-deva-serif",
  display: "swap",
  preload: false,
  src: [
    { path: "./fonts/noto_serif_devanagari_regular.ttf", weight: "400", style: "normal" },
    { path: "./fonts/noto_serif_devanagari_bold.ttf", weight: "700", style: "normal" },
  ],
});

export const viewport: Viewport = {
  themeColor: "#0f0b08",
  width: "device-width",
  initialScale: 1,
};



export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`h-full antialiased ${theSeasons.variable} ${theSeasonsTemp.variable} ${manrope.variable} ${devanagari.variable} ${devanagariSerif.variable}`}>
      <body>
        <Analytics />
        {children}
        <OpenInApp />
        <ConfirmationDialog />
      </body>
    </html>
  );
}
