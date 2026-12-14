"use client";

export function MenuJump({ sections }: { sections: { slug: string; title: string }[] }) {
  return (
    <select aria-label="Jump to menu section" value=""
      className="min-h-11 min-w-0 flex-1 rounded-xl border border-crema-300 bg-white px-2 xl:hidden"
      onChange={event => {
        const id = event.target.value;
        if (id) window.location.hash = id;
      }}>
      <option value="" disabled>Sections</option>
      {sections.map(({ slug, title }) => <option key={slug} value={slug}>{title}</option>)}
    </select>
  );
}
