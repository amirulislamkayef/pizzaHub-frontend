import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, Clock, Flame, Pizza, ShieldCheck, Truck } from "lucide-react";
import Banner from "@/components/Banner";
import FeaturedGrid from "@/components/FeaturedGrid";

async function getFeatured() {
  const { connection } = await import("next/server");
  await connection(); // opt this page out of static caching (live product data)
  try {
    const base = process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:5000";
    const res = await fetch(`${base}/api/public/products?limit=6&sort=newest`, { cache: "no-store" });
    const json = await res.json().catch(() => null);
    return json?.data?.items || [];
  } catch { return []; }
}

async function FeaturedSection() {
  const featured = await getFeatured();
  if (featured.length) return <FeaturedGrid products={featured} />;
  return (
    <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center">
      <Pizza className="mx-auto size-10 text-red-700" />
      <h3 className="mt-3 text-lg font-bold">No approved dishes yet</h3>
      <p className="mt-1 text-sm text-muted-foreground">Our vendors are firing up the ovens. Check back soon — or open Browse Pizza.</p>
      <Link href="/browse-pizza" className="mt-4 inline-flex h-10 items-center rounded-xl bg-red-700 px-5 font-semibold text-white hover:bg-red-800">Browse Pizza</Link>
    </div>
  );
}

export default function Home() {
  return (
    <main>
      <Banner />
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-red-700 dark:text-red-400">Fresh from our vendors</p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">Featured Pizza &amp; Pizza</h2>
            <p className="mt-2 max-w-xl text-muted-foreground">Every dish below was added by a verified premium vendor and approved by our team.</p>
          </div>
          <Link href="/browse-pizza" className="inline-flex h-11 items-center gap-2 rounded-xl bg-red-700 px-5 font-semibold text-white hover:bg-red-800">
            Browse Pizza <ArrowRight className="size-4" />
          </Link>
        </div>
        <Suspense fallback={<div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{[0, 1, 2].map((i) => <div key={i} className="h-72 animate-pulse rounded-2xl bg-muted" />)}</div>}>
          <FeaturedSection />
        </Suspense>
      </section>
      <section className="border-y border-border bg-card">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-3 sm:px-6 lg:px-8">
          {[
            { icon: Flame, title: "Wood-fired fresh", text: "Hand-stretched dough and premium toppings, baked to order." },
            { icon: Truck, title: "Fast, careful delivery", text: "Hot at your door, tracked from oven to table." },
            { icon: ShieldCheck, title: "Approved vendors only", text: "Premium vendors, admin-reviewed menu, real order tracking." },
          ].map((f) => (
            <div key={f.title} className="flex gap-4">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-red-700/10 text-red-700 dark:text-red-400"><f.icon className="size-5" /></div>
              <div><h3 className="font-bold">{f.title}</h3><p className="mt-1 text-sm text-muted-foreground">{f.text}</p></div>
            </div>
          ))}
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-r from-red-800 via-red-700 to-rose-600 p-8 text-white sm:p-12">
          <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-red-100"><Clock className="size-4" /> Open daily 11 AM – 11 PM</p>
          <h2 className="mt-3 max-w-2xl text-3xl font-extrabold sm:text-4xl">Hungry? Your next slice is one order away.</h2>
          <p className="mt-3 max-w-xl text-red-100">Browse approved Pizza and Pizza from local premium vendors, pick a quantity, and track your order live in your dashboard.</p>
          <Link href="/browse-pizza" className="mt-6 inline-flex h-12 items-center gap-2 rounded-xl bg-white px-6 font-bold text-red-800 hover:bg-red-50">Order Now <ArrowRight className="size-4" /></Link>
        </div>
      </section>
    </main>
  );
}
