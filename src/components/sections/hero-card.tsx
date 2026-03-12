"use client";

import { SITE } from "@/lib/constants";
import { BentoCard } from "@/components/ui/bento-card";

export const HeroCard = () => {
  return (
    <BentoCard className="col-span-full lg:col-span-2 row-span-2 flex flex-col justify-center items-center text-center relative overflow-hidden">
      <div className="relative z-10">
        <h1 className="font-display text-5xl md:text-7xl font-bold tracking-tight text-glow">
          {SITE.name}
        </h1>
        <p className="font-display text-5xl md:text-7xl font-bold tracking-tight text-outline mt-1" aria-hidden="true">
          {SITE.name}
        </p>
        <p className="text-lg md:text-xl text-text-secondary mt-4 max-w-md">
          {SITE.description}
        </p>
      </div>
    </BentoCard>
  );
};
