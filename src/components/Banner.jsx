import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Flame } from "lucide-react";

import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";

export default function Banner() {
  return (
    <section className="relative isolate flex min-h-[520px] w-full items-center overflow-hidden sm:min-h-[600px]">
      {/* Background Image */}
      <Image
        src="/images/banner.jpeg"
        alt="Freshly baked artisan pizza at PizzaHub"
        fill
        sizes="100vw"
        preload
        className="object-cover object-center"
      />

      {/* Dark Gradient Overlay for Readability */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/65 to-black/35"
      />

      {/* Content */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="max-w-2xl space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-orange-500/30 bg-orange-500/15 px-3.5 py-1 text-xs font-semibold tracking-wide text-orange-300 uppercase backdrop-blur-sm">
            <Flame className="size-3.5 text-orange-400" />
            Wood-Fired &amp; Freshly Made
          </div>

          <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
            Hot, Cheesy &amp; Delivered{" "}
            <span className="text-orange-500">Fresh to Your Door</span>
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-neutral-200 sm:text-lg">
            Hand-stretched dough, rich San Marzano tomato sauce, and premium
            toppings baked to perfection. Explore our signature pizzas and
            combos crafted for every craving.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href="/browse-pizza"
              className={cn(
                buttonVariants({ size: "lg" }),
                "h-11 gap-2 bg-orange-600 px-6 text-base font-semibold text-white hover:bg-orange-700"
              )}
            >
              Browse Menu
              <ArrowRight className="size-4" />
            </Link>

            <Link
              href="/sign-up"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "h-11 border-white/30 bg-white/10 px-6 text-base font-semibold text-white backdrop-blur-sm hover:bg-white/20 hover:text-white"
              )}
            >
              Order Now
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
