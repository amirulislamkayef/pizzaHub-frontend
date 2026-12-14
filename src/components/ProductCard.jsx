"use client";
import { useState } from "react";
import Image from "next/image";
import { Minus, Plus, ShoppingBag, Store } from "lucide-react";
import { formatMoney } from "@/lib/api";
import { Badge } from "@/components/ui/badge";

export default function ProductCard({ product, onOrder, ordering = false }) {
  const [qty, setQty] = useState(1);
  return (
    <article className="group overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        {product.image ? (
          <Image src={product.image} alt={product.name} fill sizes="(max-width:768px) 100vw, 33vw" className="object-cover transition duration-500 group-hover:scale-105" unoptimized />
        ) : (
          <div className="flex h-full items-center justify-center text-5xl">🍕</div>
        )}
        <Badge className="absolute left-3 top-3 bg-red-700 text-white hover:bg-red-700">{product.category}</Badge>
      </div>
      <div className="space-y-3 p-4">
        <div>
          <h3 className="font-bold text-foreground">{product.name}</h3>
          <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{product.description}</p>
          <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground"><Store className="size-3.5" /> {product.vendorName || "PizzaHub Vendor"}</p>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-lg font-extrabold text-red-700 dark:text-red-400">{formatMoney(product.price)}</span>
          <div className="flex items-center gap-2">
            <button type="button" aria-label="Decrease quantity" onClick={() => setQty(Math.max(1, qty - 1))} className="inline-flex size-7 items-center justify-center rounded-full border border-border hover:bg-muted"><Minus className="size-3.5" /></button>
            <span className="w-5 text-center text-sm font-semibold">{qty}</span>
            <button type="button" aria-label="Increase quantity" onClick={() => setQty(Math.min(100, qty + 1))} className="inline-flex size-7 items-center justify-center rounded-full border border-border hover:bg-muted"><Plus className="size-3.5" /></button>
          </div>
        </div>
        <button type="button" disabled={ordering} onClick={() => onOrder?.(product, qty)}
          className="flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-700 to-rose-600 font-semibold text-white transition hover:from-red-800 hover:to-rose-700 disabled:opacity-60">
          <ShoppingBag className="size-4" /> {ordering ? "Placing order…" : "Order Now"}
        </button>
      </div>
    </article>
  );
}
