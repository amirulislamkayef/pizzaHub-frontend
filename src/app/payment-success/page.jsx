"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { BadgeCheck, Loader2, TriangleAlert } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { toast } from "@/components/ui/toast";

function Inner() {
  const sp = useSearchParams();
  const sessionId = sp.get("session_id");
  const [state, setState] = useState("verifying"); // verifying | done | error
  const [message, setMessage] = useState("Verifying your payment with Stripe on the server…");
  const ran = useRef(false);

  const verify = async () => {
    if (!sessionId) { setState("error"); setMessage("Missing Stripe session_id. Please return from checkout."); return; }
    setState("verifying"); setMessage("Verifying your payment with Stripe on the server…");
    try {
      const res = await fetch("/api/stripe/verify-payment", {
        method: "POST", credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || json?.success === false) throw new Error(json?.message || "Payment verification failed");
      await authClient.getSession(); // refresh session so premium:true shows immediately
      setState("done");
      toast.add({ title: "Premium activated", description: "You can now add products from your vendor dashboard." });
    } catch (e) { setState("error"); setMessage(e.message); }
  };
  useEffect(() => { if (!ran.current) { ran.current = true; verify(); } }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <main className="mx-auto flex max-w-xl flex-col items-center px-4 py-20 text-center">
      {state === "verifying" && <><Loader2 className="size-12 animate-spin text-red-700" /><h1 className="mt-4 text-2xl font-extrabold">Confirming your payment…</h1><p className="mt-2 text-muted-foreground">{message}</p></>}
      {state === "done" && <><BadgeCheck className="size-14 text-emerald-600" /><h1 className="mt-4 text-3xl font-extrabold">Premium Activated 🎉</h1><p className="mt-2 text-muted-foreground">Your vendor account is now Premium for life. Head to your dashboard and add your first product — no need to log out.</p>
        <div className="mt-6 flex gap-3"><Link href="/dashboard/add-product" className="h-11 rounded-xl bg-red-700 px-5 inline-flex items-center font-semibold text-white hover:bg-red-800">Add a Product</Link><Link href="/dashboard" className="h-11 rounded-xl border border-border px-5 inline-flex items-center font-semibold hover:bg-muted">Dashboard</Link></div></>}
      {state === "error" && <><TriangleAlert className="size-14 text-red-600" /><h1 className="mt-4 text-2xl font-extrabold">Payment not verified yet</h1><p className="mt-2 text-muted-foreground">{message}</p>
        <div className="mt-6 flex gap-3"><button type="button" onClick={verify} className="h-11 rounded-xl bg-red-700 px-5 font-semibold text-white hover:bg-red-800">Retry verification</button><Link href="/dashboard/premium" className="h-11 rounded-xl border border-border px-5 inline-flex items-center font-semibold hover:bg-muted">Premium page</Link></div></>}
    </main>
  );
}
export default function PaymentSuccessPage() {
  return <Suspense fallback={<main className="py-20 text-center"><Loader2 className="mx-auto size-10 animate-spin text-red-700" /></main>}><Inner /></Suspense>;
}
