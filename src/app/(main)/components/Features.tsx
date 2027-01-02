"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Content } from "../lib/content";
import { Icon } from "@/components/Lordicon";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export default function Features({ t }: Readonly<{ t: Content["features"] }>) {
  const root = useRef<HTMLElement>(null);
  return (
    <section ref={root} id="features" aria-labelledby="features-title" className="relative px-5 py-24 md:px-8 md:py-32">
      <div className="mx-auto grid max-w-6xl gap-14 lg:grid-cols-[5fr_7fr] lg:gap-24">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <h2 id="features-title" data-split className="text-[clamp(2rem,4vw,3.25rem)] leading-[1.1]">
            {t.title}
          </h2>
          <p className="mt-6 max-w-[44ch] text-lg text-ivory/75">{t.body}</p>
        </div>

        <div className="border-b border-ivory/10">
          {t.items.map((f) => (
            <article
              key={f.id}
              className="feature spot items-center grid grid-cols-[3.5rem_1fr] gap-6 border-t border-ivory/10 px-2 py-8 md:gap-8"
            >
              <Icon src={f.id} target="parent" className="size-14" />
              <div>
                <h3 className="text-2xl md:text-3xl">{f.title}</h3>
                <p className="mt-2 max-w-[52ch] text-ivory/75">{f.body}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
