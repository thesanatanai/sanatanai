import type { Content } from "../lib/content";

export default function Faq({ t }: Readonly<{ t: Content["faq"] }>) {
  return (
    <section id="faq" aria-labelledby="faq-title" className="relative px-5 py-24 md:px-8 md:py-32">
      <div className="mx-auto max-w-3xl">
        <h2 id="faq-title" data-split className="text-[clamp(2rem,4vw,3.25rem)] leading-[1.1]">
          {t.title}
        </h2>
        <div className="mt-12 divide-y divide-ivory/10 border-y border-ivory/10">
          {t.items.map((f, i) => (
            <details key={f.q} className="group py-1" open={i === 0}>
              <summary className="flex cursor-pointer items-center justify-between gap-6 py-5 font-display text-lg md:text-xl">
                {f.q}
                <span aria-hidden="true" className="faq-plus shrink-0 text-3xl leading-none text-ember">
                  +
                </span>
              </summary>
              <p className="max-w-[60ch] pb-6 text-ivory/75">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
