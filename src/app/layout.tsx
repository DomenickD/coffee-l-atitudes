import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Playfair_Display } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/components/cart/CartContext";
import { Navbar } from "@/components/layout/Navbar";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { Footer } from "@/components/layout/Footer";
import { STORE_EMAIL } from "@/lib/square/client";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://www.coffeelatitudes.com";

export const metadata: Metadata = {
  title: "Coffee Latitudes | Direct-Trade Micro-Lot Roastery & Café in Tampa",
  description:
    "Farm-to-cup specialty coffee roasted in Tampa, FL. Order local café pick-up, custom-ground single-origin coffee bags, subscriptions, and brewing gear. Free shipping over $55.",
  metadataBase: new URL(SITE_URL),
  openGraph: {
    type: "website",
    siteName: "Coffee Latitudes",
    title: "Coffee Latitudes | Tampa Roastery & Specialty Café",
    description:
      "Small-batch specialty coffee roasted in Tampa, FL. Order local pick-up or custom-ground bags shipped fresh.",
    url: SITE_URL,
  },
};

const LOCAL_BUSINESS_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "CafeOrCoffeeShop",
  name: "Coffee Latitudes",
  url: "https://www.coffeelatitudes.com",
  telephone: "+1-813-575-8000",
  email: STORE_EMAIL,
  priceRange: "$$",
  servesCuisine: ["Coffee", "Espresso", "Bakery", "Breakfast", "Sandwiches"],
  address: {
    "@type": "PostalAddress",
    streetAddress: "6431 E. County Line Rd., Unit #110",
    addressLocality: "Tampa",
    addressRegion: "FL",
    postalCode: "33647",
    addressCountry: "US",
  },
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      opens: "07:00",
      closes: "18:00",
    },
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: "Saturday",
      opens: "08:00",
      closes: "17:00",
    },
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: "Sunday",
      opens: "09:00",
      closes: "17:00",
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${inter.variable} ${jetbrains.variable}`}
    >
      <body className="flex min-h-screen flex-col font-sans">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(LOCAL_BUSINESS_JSON_LD),
          }}
        />
        <CartProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <CartDrawer />
        </CartProvider>
      </body>
    </html>
  );
}
