"use client";

import { useState } from "react";
import { ArrowRight, Coffee, RotateCcw } from "lucide-react";
import { recommend, tastes, type Drink, type Taste } from "@/lib/drinks";

export function DrinkFinder({ drinks }: { drinks: Drink[] }) {
  const [choices, setChoices] = useState<Taste[]>([]);
  const [index, setIndex] = useState(0);
  if (!drinks.length) return null;

  const results = recommend(drinks, choices);
  const best = results.filter(r => r.matches.length === results[0].matches.length);
  const result = best[index % (best.length || 1)];

  function toggle(taste: Taste) {
    setIndex(0);
    setChoices(choices.includes(taste)
      ? choices.filter(t => t !== taste)
      : [...choices.slice(-1), taste]);
  }

  return (
    <section id="drink-finder" aria-labelledby="finder-title"
      className="mx-auto mt-6 max-w-7xl scroll-mt-40 px-4 sm:px-6 lg:px-8">
      <div className="grid overflow-hidden rounded-3xl border border-crema-300 bg-crema-100 lg:grid-cols-[1.2fr_1fr]">
        <div className="p-5 sm:p-8">
          <div className="flex items-center justify-between gap-2">
            <h2 id="finder-title" className="font-serif text-2xl font-semibold sm:text-3xl">Find your drink</h2>
            <button type="button" disabled={!choices.length} onClick={() => { setChoices([]); setIndex(0); }}
              className="inline-flex min-h-11 items-center gap-1 text-sm underline underline-offset-4 disabled:invisible">
              <RotateCcw size={14} /> Reset
            </button>
          </div>
          <p className="mt-1 text-sm">Pick one or two flavors you love.</p>
          <div role="group" aria-label="Flavor preferences" className="mt-4 flex flex-wrap gap-2">
            {tastes.filter(t => drinks.some(d => d.notes.includes(t))).map(taste => (
              <button type="button" key={taste} aria-pressed={choices.includes(taste)}
                onClick={() => toggle(taste)}
                className="min-h-11 rounded-full border border-crema-400 bg-white px-4 text-sm font-medium transition hover:border-canopy-800 aria-pressed:border-canopy-800 aria-pressed:bg-canopy-800 aria-pressed:text-white">
                {taste}
              </button>
            ))}
          </div>
        </div>
        <div className="roastery-wall flex flex-col justify-center bg-canopy-900 p-5 text-crema-50 sm:p-8">
          <div aria-live="polite" aria-atomic="true">
            {result ? (
              <>
                <p className="font-mono text-xs uppercase tracking-widest text-crema-200">
                  {result.matches.length < choices.length ? "Closest match" : "Your match"} · {result.matches.join(" + ")}
                </p>
                <h3 className="mt-2 font-serif text-2xl font-semibold">{result.drink.name}</h3>
                <p className="mt-2 text-sm leading-relaxed">{result.drink.reason}</p>
                {!result.drink.slug && <p className="mt-3 text-sm font-semibold text-crema-200">Ask at the café about today’s availability.</p>}
              </>
            ) : (
              <div className="flex items-center gap-4">
                <Coffee size={36} className="shrink-0 text-crema-300" />
                <p className="font-serif text-xl">What sounds good today? Try {drinks[0].notes.slice(0, 2).join(" + ")}.</p>
              </div>
            )}
          </div>
          {result && (
            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm font-semibold">
              {result.drink.slug && (
                <a href={`#drink-${result.drink.slug}`} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-crema-100 px-5 text-espresso-950 hover:bg-white">
                  Choose options <ArrowRight size={16} />
                </a>
              )}
              {best.length > 1 && (
                <button type="button" onClick={() => setIndex((index + 1) % best.length)}
                  className="min-h-11 underline underline-offset-4">Another match</button>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
