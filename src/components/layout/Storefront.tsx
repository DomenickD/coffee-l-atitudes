"use client";

import { usePathname } from "next/navigation";
import { CartProvider } from "@/components/cart/CartContext";
import { Navbar } from "./Navbar";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { Footer } from "./Footer";

export function Storefront({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  if (path.startsWith("/embed/")) return <main>{children}</main>;
  return (
    <CartProvider>
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
      <CartDrawer />
    </CartProvider>
  );
}
