import React, { Suspense } from "react";
import { Compass } from "lucide-react";
import { getVerifiedOrigins } from "@/lib/origins";
import { OriginsExplorerClient } from "@/components/origins/OriginsExplorerClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Origins Map & Coffee Belt Stories | Coffee Latitudes",
  description:
    "Explore the global Coffee Belt (23.5° N to 23.5° S). Click any origin pin to read the producers' story, trace the journey to our Tampa roastery, and shop fresh-roasted bags.",
};

export default async function OriginsPage() {
  const origins = await getVerifiedOrigins();

  return (
    <div className="pt-20">
      <section className="roastery-wall bg-espresso-950 py-12 text-crema-50 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.24em] text-crema-300 sm:tracking-[0.3em]">
            <Compass className="h-4 w-4 text-terracotta-400" />
            23.5° N — 23.5° S • Coffee Belt Origins
          </p>
          <h1 className="mt-2 font-serif text-[clamp(1.85rem,4.5vw,3rem)] font-semibold leading-tight tracking-tight text-white">
            Where Our Coffee Comes From
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-crema-200/85">
            Every single-origin lot we roast in Tampa starts in a distinct
            micro-climate along the Coffee Belt. Click any pin on the map to
            trace its journey to our roaster, meet the growers, and shop fresh
            bags.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <Suspense
          fallback={
            <div className="py-12 text-center text-sm text-espresso-700">
              Loading Coffee Belt map...
            </div>
          }
        >
          <OriginsExplorerClient origins={origins} />
        </Suspense>
      </section>
    </div>
  );
}
