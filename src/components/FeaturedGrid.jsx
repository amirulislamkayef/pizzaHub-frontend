"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import ProductCard from "@/components/ProductCard";
import { api } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { toast } from "@/components/ui/toast";

export default function FeaturedGrid({ products }) {
  const { data: session } = useSession();
  const router = useRouter();
  const [orderingId, setOrderingId] = useState(null);
  const order = async (product, qty) => {
    if (!session?.user) { toast.add({ type: "error", title: "Sign in required", description: "Please sign in to place an order." }); router.push("/sign-in"); return; }
    setOrderingId(product._id);
    try {
      await api.post("/api/orders", { productId: product._id, quantity: qty });
      toast.add({ title: "Order placed", description: `${product.name} × ${qty} — demo payment, no charge taken.` });
      router.push("/dashboard/my-orders");
    } catch (e) { toast.add({ type: "error", title: "Order failed", description: e.message }); }
    finally { setOrderingId(null); }
  };
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {products.map((p) => <ProductCard key={p._id} product={p} ordering={orderingId === p._id} onOrder={order} />)}
    </div>
  );
}
