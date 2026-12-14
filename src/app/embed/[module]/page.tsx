import { HeroPointingStage } from "@/components/hero/HeroPointingStage";
import { notFound } from "next/navigation";
import { CoffeeFinder } from "@/components/products/CoffeeFinder";
import { NewsletterSignupBand } from "@/components/newsletter/NewsletterSignupBand";
import { HomeOriginsMap } from "@/components/origins/HomeOriginsMap";
import { coffeeOptions } from "@/lib/coffee-match";
import { getShopProducts } from "@/lib/square/catalog";
import { getVerifiedOrigins } from "@/lib/origins";
import { squareItemLinks } from "@/config/siteConfig";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };

export default async function Embed({ params }: { params: Promise<{ module: string }> }) {
  switch ((await params).module) {
    case "hero":
      return <HeroPointingStage embedded />;
    case "coffee":
      return <CoffeeFinder coffees={coffeeOptions(await getShopProducts())} destinations={squareItemLinks} />;
    case "newsletter":
      return <NewsletterSignupBand />;
    case "origins":
      return <HomeOriginsMap origins={await getVerifiedOrigins()} embedded />;
    default:
      notFound();
  }
}
