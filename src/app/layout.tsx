import type { Metadata, Viewport } from "next";
import { Playfair_Display, Inter, Great_Vibes } from "next/font/google";
import "./globals.css";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["300", "400", "500", "600"],
  display: "swap",
});

const greatVibes = Great_Vibes({
  subsets: ["latin"],
  variable: "--font-script",
  weight: ["400"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://mystery-christmas-gift.vercel.app"),
  title: "Mystery Christmas Gift — Unwrap the Magic",
  description:
    "An interactive 3D cinematic Christmas wonderland. Explore four handcrafted mystery gift boxes, unwrap heartfelt surprises, share your wishes, and step into the magic of winter.",
  openGraph: {
    title: "Mystery Christmas Gift — Unwrap the Magic",
    description:
      "Every box holds a little magic. Choose your 3D gift and discover what's waiting inside.",
    type: "website",
    images: [
      {
        url: "/images/santa-3d.jpg",
        width: 1024,
        height: 1024,
        alt: "3D render of Santa Claus holding a glowing red and gold mystery Christmas gift",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Mystery Christmas Gift — Unwrap the Magic",
    description:
      "Every box holds a little magic. Choose your 3D gift and discover what's waiting inside.",
    images: ["/images/santa-3d.jpg"],
  },
};

export const viewport: Viewport = {
  themeColor: "#050810",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${inter.variable} ${greatVibes.variable}`}
    >
      <body className="bg-[#050810] font-sans text-[#F8FAFC] antialiased selection:bg-[#F5C76B]/30 selection:text-[#FFF2CC]">
        {children}
      </body>
    </html>
  );
}
