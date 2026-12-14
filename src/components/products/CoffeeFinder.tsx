"use client";

import { useState } from "react";
import { ArrowRight, Coffee as Cup, RotateCcw } from "lucide-react";
import { flavors, matchCoffee, roasts, type Coffee, type Flavor, type Roast } from "@/lib/coffee-match";

export function CoffeeFinder({ coffees, destinations }: {
  coffees: Coffee[];
  destinations?: Record<string, string>;
}) {
  const [choices, setChoices] = useState<Flavor[]>([]);
  const [roast, setRoast] = useState<Roast>("Any");
  const [index, setIndex] = useState(0);
  const results = matchCoffee(coffees, choices, roast);
  const result = results[index];
  const coffee = result?.coffee;
  const available = flavors.filter(f => matchCoffee(coffees, [f], "Any").length);
  const control = "min-h-11 rounded-full border border-crema-400 px-4 text-sm font-medium hover:border-espresso-950 aria-pressed:bg-canopy-800 aria-pressed:text-white";

  return (
    <section id="coffee-finder" aria-labelledby="coffee-title" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid overflow-hidden rounded-3xl border border-crema-300 bg-crema-100 lg:grid-cols-[1.2fr_1fr]">
        <div className="p-5 sm:p-9">
          <div className="flex items-center justify-between gap-2">
            <h2 id="coffee-title" className="font-serif text-3xl font-semibold tracking-tight sm:text-4xl">Find your coffee</h2>
            <button type="button" disabled={!choices.length && roast === "Any"}
              onClick={() => { setChoices([]); setRoast("Any"); setIndex(0); }}
              className="inline-flex min-h-11 items-center gap-1 text-sm underline disabled:invisible">
              <RotateCcw size={14}/> Reset
            </button>
          </div>
          <p className="mt-2 text-sm">{available.length ? "Choose one or two flavors you love in a bag of coffee." : "No bags with tasting notes are available today."}</p>
          <div role="group" aria-label="Coffee flavors" className="mt-5 flex flex-wrap gap-2">
            {available.map(f => (
              <button key={f} type="button" aria-pressed={choices.includes(f)} className={control}
                disabled={choices.length === 2 && !choices.includes(f)}
                onClick={() => {
                  setIndex(0);
                  setChoices(choices.includes(f) ? choices.filter(c => c !== f) : [...choices, f]);
                }}>{f}</button>
            ))}
          </div>
          {choices.length === 2 && <p className="mt-2 text-xs">Tap a selected flavor to change it.</p>}
          <label className="mt-5 flex flex-wrap items-center gap-3 text-sm font-semibold">
            Roast preference
            <select className="min-h-11 rounded-lg border border-crema-300 bg-white px-4 text-base" value={roast}
              onChange={e => { setRoast(e.target.value as Roast); setIndex(0); }}>
              {roasts.map(r => <option key={r}>{r}</option>)}
            </select>
          </label>
        </div>
        <div className="roastery-wall flex flex-col justify-center p-6 text-crema-50 sm:p-9">
          <div aria-live="polite" aria-atomic="true">
            {coffee ? <>
              <p className="font-mono text-xs uppercase tracking-widest text-crema-200">
                {result.matches.length === choices.length ? "Your match" : "Partial match"} · {result.matches.join(" + ")}
              </p>
              <h3 className="mt-3 font-serif text-3xl font-semibold">{coffee.name}</h3>
              <p className="mt-3">{coffee.tastingNotes.join(" · ")}</p>
              <p className="mt-2 text-sm text-crema-200">{coffee.roastLevel && coffee.roastLevel + " · "}From ${(coffee.priceCents / 100).toFixed(2)}</p>
            </> : <>
              <Cup size={34} className="mb-4 text-crema-300"/>
              <p className="font-serif text-2xl">{choices.length ? "No matching bags in this roast. Try another flavor or select Any." : "Your match starts with a tasting note."}</p>
            </>}
          </div>
          {coffee && <div className="mt-5 flex flex-wrap items-center gap-4 text-sm font-semibold">
            <a className="inline-flex min-h-11 items-center gap-2 rounded-full bg-crema-50 px-5 text-espresso-950 hover:bg-crema-200"
              href={destinations?.[coffee.id] || "/shop/" + coffee.slug}
              target={destinations ? "_blank" : undefined} rel="noopener noreferrer">
              View coffee <ArrowRight size={16}/>
            </a>
            {results.length > 1 && <button type="button" className="min-h-11 underline underline-offset-4"
              onClick={() => setIndex((index + 1) % results.length)}>Next match ({index + 1}/{results.length})</button>}
          </div>}
        </div>
      </div>
    </section>
  );
}
