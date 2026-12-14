import Link from "next/link";
import { CircleX } from "lucide-react";
export default function PaymentCancelPage() {
  return (
    <main className="mx-auto flex max-w-xl flex-col items-center px-4 py-20 text-center">
      <CircleX className="size-14 text-red-600" />
      <h1 className="mt-4 text-3xl font-extrabold">Payment cancelled</h1>
      <p className="mt-2 text-muted-foreground">No charge was made and Premium was not activated. You can try again whenever you are ready.</p>
      <div className="mt-6 flex gap-3">
        <Link href="/dashboard/premium" className="inline-flex h-11 items-center rounded-xl bg-red-700 px-5 font-semibold text-white hover:bg-red-800">Back to Premium</Link>
        <Link href="/dashboard" className="inline-flex h-11 items-center rounded-xl border border-border px-5 font-semibold hover:bg-muted">Dashboard</Link>
      </div>
    </main>
  );
}
