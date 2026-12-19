import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "@/src/styles/globals.css";

const bodoniModa = localFont({
  src: "../public/fonts/BodoniModa-Variable.woff2",
  weight: "400 700",
  variable: "--font-bodoni",
  display: "swap",
});

const manrope = localFont({
  src: "../public/fonts/Manrope-Variable.woff2",
  weight: "300 700",
  variable: "--font-manrope",
  display: "swap",
});

const antonFont = localFont({
  src: "../public/fonts/Anton-Regular.ttf",
  weight: "400",
  variable: "--font-anton",
  display: "swap",
});

const delaGothicFont = localFont({
  src: "../public/fonts/DelaGothicOne-Regular.ttf",
  weight: "400",
  variable: "--font-dela",
  display: "swap",
});

const permanentMarkerFont = localFont({
  src: "../public/fonts/PermanentMarker-Regular.ttf",
  weight: "400",
  variable: "--font-marker",
  display: "swap",
});

const zenKakuFont = localFont({
  src: [
    { path: "../public/fonts/ZenKakuGothicNew-Regular.ttf", weight: "400", style: "normal" },
    { path: "../public/fonts/ZenKakuGothicNew-Bold.ttf", weight: "700", style: "normal" },
  ],
  variable: "--font-zen",
  display: "swap",
});

const yomogiFont = localFont({
  src: "../public/fonts/Yomogi-Regular.ttf",
  weight: "400",
  variable: "--font-yomogi",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://imdhanush-v.github.io/Dhanush-V-Portfolio/"),
  title: "Dhanush V. — Anime Portfolio · Hallway & Episodes",
  description:
    "Interactive 3D anime hallway and episode-driven portfolio of Dhanush V. — MSc Data Analytics, Applied AI Engineering, clinical platforms, and expressive web systems.",
  icons: {
    icon: "./favicon.svg",
  },
  openGraph: {
    title: "Dhanush V. — Anime Portfolio · Hallway & Episodes",
    description:
      "Walk the sunset dojo hallway through Episodes, Profile, Skills, and Letter.",
    type: "website",
    images: [{ url: "./textures/hallway/school-wall-painted.webp", alt: "Golden-hour school hallway" }],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0E0F14",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-sky="sunset">
      <body
        className={`${bodoniModa.variable} ${manrope.variable} ${antonFont.variable} ${delaGothicFont.variable} ${permanentMarkerFont.variable} ${zenKakuFont.variable} ${yomogiFont.variable} font-sans antialiased`}
      >
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[120] focus:border-2 focus:border-[#0E0F14] focus:bg-[#FF6A2B] focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:text-[#0E0F14]"
        >
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
