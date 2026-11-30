import { NextRequest, NextResponse } from "next/server";
import { getCatalog } from "@/lib/square/catalog";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const roast = searchParams.get("roast");
    const featured = searchParams.get("featured");
    const q = searchParams.get("q")?.trim().toLowerCase();

    const { products: allProducts, source } = await getCatalog();

    const products = allProducts.filter((p) => {
      if (category && category !== "all" && p.category.slug !== category) {
        return false;
      }
      if (roast && roast !== "all") {
        if (!(p.roastLevel || "").toLowerCase().includes(roast.toLowerCase())) {
          return false;
        }
      }
      if (featured === "true" && !p.isFeatured) {
        return false;
      }
      if (q) {
        const hay = `${p.name} ${p.description} ${p.origin || ""} ${p.tastingNotes.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return NextResponse.json(
      { products, count: products.length, source },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET /api/products failed:", error);
    return NextResponse.json(
      { error: "Unable to load catalog." },
      { status: 500 }
    );
  }
}
