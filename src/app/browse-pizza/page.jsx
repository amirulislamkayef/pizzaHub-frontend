"use client";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, Pizza, Search } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import { api } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { toast } from "@/components/ui/toast";
import { Skeleton } from "@/components/ui/skeleton";

const inputCls = "h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-red-700/40";

function BrowseInner() {
  const router = useRouter();
  const sp = useSearchParams();
  const { data: session } = useSession();
  const [items, setItems] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [orderingId, setOrderingId] = useState(null);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({ search: sp.get("search") || "", category: "", minPrice: "", maxPrice: "", sort: "newest", page: 1 });

  useEffect(() => {
    let alive = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- syncing loading UI with an external fetch
    setLoading(true); setError("");
    const q = new URLSearchParams({ limit: "12", page: String(form.page), sort: form.sort });
    if (form.search) q.set("search", form.search);
    if (form.category) q.set("category", form.category);
    if (form.minPrice) q.set("minPrice", form.minPrice);
    if (form.maxPrice) q.set("maxPrice", form.maxPrice);
    api.get(`/api/public/products?${q}`)
      .then((d) => { if (alive) { setItems(d.items); setTotalPages(d.totalPages || 1); } })
      .catch((e) => alive && setError(e.message))
      .finally(() => alive && setLoading(false));
    return () => { alive = false; };
  }, [form]);

  const order = async (product, qty) => {
    if (!session?.user) { toast.add({ type: "error", title: "Sign in required", description: "Please sign in to place an order." }); router.push("/sign-in"); return; }
    setOrderingId(product._id);
    try {
      await api.post("/api/orders", { productId: product._id, quantity: qty });
      toast.add({ title: "Order placed", description: `${product.name} × ${qty} — Demo Payment, no charge taken.` });
      router.push("/dashboard/my-orders");
    } catch (e) { toast.add({ type: "error", title: "Order failed", description: e.message }); }
    finally { setOrderingId(null); }
  };
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v, page: k === "page" ? v : 1 }));

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <p className="text-sm font-bold uppercase tracking-widest text-red-700 dark:text-red-400">Marketplace</p>
      <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">Browse Pizza</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">Approved Pizza and Pizza from premium vendors. Prices and totals are always calculated on the server.</p>

      <div className="mt-8 grid gap-3 rounded-2xl border border-border bg-card p-4 sm:grid-cols-2 lg:grid-cols-5">
        <label className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input value={form.search} onChange={(e) => set("search", e.target.value)} placeholder="Search by name…" className={inputCls + " pl-9"} />
        </label>
        <select value={form.category} onChange={(e) => set("category", e.target.value)} className={inputCls}>
          <option value="">All categories</option><option>Pizza</option><option>Pizza</option>
        </select>
        <input type="number" min="0" value={form.minPrice} onChange={(e) => set("minPrice", e.target.value)} placeholder="Min price" className={inputCls} />
        <input type="number" min="0" value={form.maxPrice} onChange={(e) => set("maxPrice", e.target.value)} placeholder="Max price" className={inputCls} />
        <select value={form.sort} onChange={(e) => set("sort", e.target.value)} className={inputCls + " lg:col-span-2"}>
          <option value="newest">Sort: Newest</option><option value="price-asc">Price: Low to High</option><option value="price-desc">Price: High to Low</option>
        </select>
        <button type="button" onClick={() => setForm({ search: "", category: "", minPrice: "", maxPrice: "", sort: "newest", page: 1 })} className="h-11 rounded-xl border border-border font-semibold hover:bg-muted">Clear filters</button>
      </div>

      {loading ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-80 rounded-2xl" />)}</div>
      ) : error ? (
        <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-8 text-center text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
          <p className="font-bold">Couldn’t load products</p><p className="mt-1 text-sm">{error}</p>
        </div>
      ) : !items.length ? (
        <div className="mt-8 rounded-2xl border border-dashed border-border bg-card p-12 text-center">
          <Pizza className="mx-auto size-10 text-red-700" />
          <h2 className="mt-3 text-lg font-bold">No approved dishes match</h2>
          <p className="mt-1 text-sm text-muted-foreground">Try a different search or clear the filters.</p>
        </div>
      ) : (
        <>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((p) => <ProductCard key={p._id} product={p} ordering={orderingId === p._id} onOrder={(prod, qty) => order(prod, qty)} />)}
          </div>
          {totalPages > 1 && (
            <div className="mt-10 flex items-center justify-center gap-3">
              <button type="button" disabled={form.page <= 1} onClick={() => set("page", form.page - 1)} className="inline-flex size-10 items-center justify-center rounded-full border border-border disabled:opacity-40"><ChevronLeft className="size-4" /></button>
              <span className="text-sm font-medium">Page {form.page} of {totalPages}</span>
              <button type="button" disabled={form.page >= totalPages} onClick={() => set("page", form.page + 1)} className="inline-flex size-10 items-center justify-center rounded-full border border-border disabled:opacity-40"><ChevronRight className="size-4" /></button>
            </div>
          )}
        </>
      )}
    </main>
  );
}

export default function BrowsePizzaPage() {
  return <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-16"><Skeleton className="h-64 rounded-2xl" /></div>}><BrowseInner /></Suspense>;
}
