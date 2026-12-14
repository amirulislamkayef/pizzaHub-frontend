"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  BadgeCheck, Crown, Loader2, Pencil, RefreshCw, ShieldCheck, ShoppingBag, Trash2, X,
} from "lucide-react";
import { api, formatDate, formatMoney, uploadImage } from "@/lib/api";
import { authClient, useSession } from "@/lib/auth-client";
import { toast } from "@/components/ui/toast";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

const inputCls = "h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-red-700/40";
const btnPrimary = "inline-flex h-10 items-center gap-2 rounded-xl bg-gradient-to-r from-red-700 to-rose-600 px-4 text-sm font-semibold text-white hover:from-red-800 hover:to-rose-700 disabled:opacity-60";
const btnGhost = "inline-flex h-9 items-center gap-1.5 rounded-lg border border-border px-3 text-xs font-semibold hover:bg-muted disabled:opacity-50";

const STATUS_STYLES = {
  pending: "bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300",
  approved: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300",
  accepted: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300",
  rejected: "bg-red-100 text-red-800 dark:bg-red-950/50 dark:text-red-300",
  cancelled: "bg-red-100 text-red-800 dark:bg-red-950/50 dark:text-red-300",
  completed: "bg-blue-100 text-blue-800 dark:bg-blue-950/50 dark:text-blue-300",
};
export function StatusBadge({ status }) {
  return <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold capitalize ${STATUS_STYLES[status] || "bg-muted text-muted-foreground"}`}>{status}</span>;
}
function Stat({ label, value, sub }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <p className="text-sm font-medium text-muted-foreground">{label}</p>
      <p className="mt-1 text-3xl font-extrabold">{value ?? "—"}</p>
      {sub && <p className="mt-1 text-xs text-muted-foreground">{sub}</p>}
    </div>
  );
}
function Empty({ title, text, href, cta }) {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center">
      <ShoppingBag className="mx-auto size-9 text-red-700" />
      <h3 className="mt-3 font-bold">{title}</h3><p className="mt-1 text-sm text-muted-foreground">{text}</p>
      {href && <Link href={href} className={btnPrimary + " mt-4"}>{cta || "Browse Pizza"}</Link>}
    </div>
  );
}
function Loading() { return <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{[0,1,2,3].map(i => <Skeleton key={i} className="h-28 rounded-2xl" />)}</div>; }

function OrderCard({ order, actions }) {
  return (
    <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-card p-4">
      {order.productImage
        ? <Image src={order.productImage} alt="" width={64} height={64} unoptimized className="size-16 rounded-xl object-cover" />
        : <div className="flex size-16 items-center justify-center rounded-xl bg-muted text-2xl">🍕</div>}
      <div className="min-w-0 flex-1">
        <p className="font-bold">{order.productName} <span className="text-sm font-medium text-muted-foreground">× {order.quantity}</span></p>
        <p className="text-xs text-muted-foreground">
          {order.customerName ? <>Customer: {order.customerName} ({order.customerEmail}) · </> : null}
          {order.vendorName ? <>Vendor: {order.vendorName} · </> : null}
          {formatDate(order.createdAt)}
        </p>
        <p className="mt-0.5 text-sm font-bold text-red-700 dark:text-red-400">{formatMoney(order.totalAmount)}</p>
      </div>
      <StatusBadge status={order.status} />
      {actions}
    </div>
  );
}

export default function DashboardSection({ section }) {
  const { data: session } = useSession();
  const user = session?.user;
  const role = user?.role || "customer";
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [payments, setPayments] = useState([]);
  const [busyId, setBusyId] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [premiumFilter, setPremiumFilter] = useState("");
  const [editing, setEditing] = useState(null);
  const [payBusy, setPayBusy] = useState(false);
  const [detail, setDetail] = useState(null);
  const [profileName, setProfileName] = useState("");
  const [profileFile, setProfileFile] = useState(null);
  const [prodForm, setProdForm] = useState({ name: "", description: "", price: "", category: "Pizza", image: "" });
  const [prodFile, setProdFile] = useState(null);

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      if (section === "overview") {
        if (role === "admin") setStats(await api.get("/api/admin/stats"));
        else if (role === "vendor") {
          const [p, o] = await Promise.all([api.get("/api/products/vendor/mine"), api.get("/api/vendor/orders")]);
          setProducts(p); setOrders(o);
          setStats({
            totalProducts: p.length, approved: p.filter(x => x.status === "approved").length,
            pending: p.filter(x => x.status === "pending").length, totalOrders: o.length,
            pendingOrders: o.filter(x => x.status === "pending").length,
            acceptedOrders: o.filter(x => x.status === "accepted").length,
            cancelledOrders: o.filter(x => x.status === "cancelled").length,
          });
        } else { const o = await api.get("/api/orders/me"); setOrders(o); }
      } else if (section === "my-orders") setOrders(await api.get("/api/orders/me"));
      else if (section === "incoming-orders") setOrders(await api.get("/api/vendor/orders"));
      else if (section === "my-products") setProducts(await api.get("/api/products/vendor/mine"));
      else if (section === "premium") setPayments(await api.get("/api/payments/mine"));
      else if (["users", "vendors", "customers"].includes(section)) {
        const preset = section === "vendors" ? "vendor" : section === "customers" ? "customer" : "";
        const q = new URLSearchParams();
        if (search) q.set("search", search);
        if (preset) q.set("role", preset); else if (statusFilter) q.set("role", statusFilter);
        if (premiumFilter) q.set("premium", premiumFilter);
        setUsers(await api.get(`/api/admin/users?${q}`));
      } else if (section === "approvals") setProducts(await api.get("/api/admin/products?status=pending"));
      else if (section === "all-products") setProducts(await api.get(`/api/admin/products${statusFilter ? `?status=${statusFilter}` : ""}`));
      else if (section === "all-orders") {
        const q = new URLSearchParams(); if (statusFilter) q.set("status", statusFilter); if (search) q.set("search", search);
        setOrders(await api.get(`/api/admin/orders?${q}`));
      } else if (section === "payments") setPayments(await api.get("/api/admin/payments"));
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }, [section, role, search, statusFilter, premiumFilter]);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- load() synchronizes state from the Express API (external system)
  useEffect(() => { if (user) load(); }, [user, load]);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- seeding form state from the session user
  useEffect(() => { if (user?.name && section === "profile") setProfileName(user.name); }, [user?.name, section]);

  const act = async (id, fn, msg) => {
    setBusyId(id);
    try { await fn(); toast.add({ title: msg }); load(); }
    catch (e) { toast.add({ type: "error", title: "Failed", description: e.message }); }
    finally { setBusyId(null); }
  };

  if (loading) return <Loading />;
  if (error) return <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200"><p className="font-bold">Couldn’t load this section</p><p className="text-sm">{error}</p><button type="button" onClick={load} className={btnGhost + " mt-3"}><RefreshCw className="size-3.5" />Retry</button></div>;

  /* ---------- Overview ---------- */
  if (section === "overview") {
    if (role === "admin" && stats) return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Stat label="Total Users" value={stats.totalUsers} /><Stat label="Vendors" value={stats.totalVendors} sub={`${stats.totalPremiumVendors} premium`} />
          <Stat label="Customers" value={stats.totalCustomers} /><Stat label="Premium Vendors" value={stats.totalPremiumVendors} />
          <Stat label="Total Products" value={stats.totalProducts} sub={`${stats.pendingProducts} pending approval`} />
          <Stat label="Pending Approvals" value={stats.pendingProducts} />
          <Stat label="Total Orders" value={stats.totalOrders} sub={`${stats.pendingOrders} pending`} /><Stat label="Completed Orders" value={stats.completedOrders} />
        </div>
        <Link href="/dashboard/approvals" className={btnPrimary}><ShieldCheck className="size-4" />Review pending products</Link>
      </div>
    );
    if (role === "vendor" && stats) return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Stat label="Total Products" value={stats.totalProducts} /><Stat label="Approved" value={stats.approved} />
          <Stat label="Pending" value={stats.pending} /><Stat label="Incoming Orders" value={stats.totalOrders} sub={`${stats.pendingOrders} pending · ${stats.acceptedOrders} accepted · ${stats.cancelledOrders} cancelled`} />
        </div>
        {!user?.premium && <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-5 dark:border-amber-900 dark:bg-amber-950/30"><div><p className="font-bold">Unlock product creation 👑</p><p className="text-sm text-muted-foreground">Premium is a one-time lifetime payment.</p></div><Link href="/dashboard/premium" className={btnPrimary}>Upgrade to Premium</Link></div>}
        <h2 className="text-lg font-bold">Recent orders</h2>
        {orders.length ? orders.slice(0, 5).map(o => <OrderCard key={o._id} order={o} />) : <Empty title="No orders yet" text="When customers order your dishes they will appear here." />}
      </div>
    );
    const counts = { total: orders.length, pending: orders.filter(o => o.status === "pending").length, accepted: orders.filter(o => o.status === "accepted").length, cancelled: orders.filter(o => o.status === "cancelled").length };
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Stat label="Total Orders" value={counts.total} /><Stat label="Pending" value={counts.pending} />
          <Stat label="Accepted" value={counts.accepted} /><Stat label="Cancelled" value={counts.cancelled} />
        </div>
        <h2 className="text-lg font-bold">Recent orders</h2>
        {orders.length ? orders.slice(0, 5).map(o => <OrderCard key={o._id} order={o} />) : <Empty title="No orders yet" text="Browse the menu and place your first order." href="/browse-pizza" cta="Browse Pizza" />}
      </div>
    );
  }

  /* ---------- My Orders (customer) ---------- */
  if (section === "my-orders") return (
    <div className="space-y-3">
      {orders.length ? orders.map(o => (
        <OrderCard key={o._id} order={o} actions={["pending", "accepted"].includes(o.status) ? (
          <button type="button" disabled={busyId === o._id} onClick={() => act(o._id, () => api.patch(`/api/orders/${o._id}/cancel`, {}), "Order cancelled")} className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50 dark:border-red-900">Cancel order</button>
        ) : null} />
      )) : <Empty title="No orders yet" text="Your placed orders will show up here with live status." href="/browse-pizza" />}
    </div>
  );

  /* ---------- Incoming Orders (vendor) ---------- */
  if (section === "incoming-orders") return (
    <div className="space-y-3">
      {orders.length ? orders.map(o => (
        <OrderCard key={o._id} order={o} actions={o.status === "pending" || o.status === "accepted" ? (
          <div className="flex gap-2">
            {o.status === "pending" && <button type="button" disabled={busyId === o._id} onClick={() => act(o._id, () => api.patch(`/api/vendor/orders/${o._id}/status`, { status: "accepted" }), "Order accepted")} className={btnGhost}>Accept</button>}
            {o.status === "accepted" && <button type="button" disabled={busyId === o._id} onClick={() => act(o._id, () => api.patch(`/api/vendor/orders/${o._id}/status`, { status: "completed" }), "Order completed")} className={btnGhost}>Mark completed</button>}
            <button type="button" disabled={busyId === o._id} onClick={() => act(o._id, () => api.patch(`/api/vendor/orders/${o._id}/status`, { status: "cancelled" }), "Order cancelled")} className="inline-flex h-9 items-center rounded-lg border border-red-200 px-3 text-xs font-semibold text-red-700 hover:bg-red-50 dark:border-red-900">Cancel</button>
          </div>
        ) : null} />
      )) : <Empty title="No incoming orders" text="Customer orders for your products will appear here." />}
    </div>
  );

  /* ---------- Profile ---------- */
  if (section === "profile") return (
    <form className="max-w-xl space-y-4 rounded-2xl border border-border bg-card p-6" onSubmit={async (e) => {
      e.preventDefault(); setBusyId("profile");
      try {
        let image = user?.image;
        if (profileFile) image = (await uploadImage(profileFile)).url;
        const { error: err } = await authClient.updateUser({ name: profileName, image });
        if (err) throw new Error(err.message);
        toast.add({ title: "Profile updated" }); await authClient.getSession(); router.refresh();
      } catch (ex) { toast.add({ type: "error", title: "Update failed", description: ex.message }); }
      finally { setBusyId(null); }
    }}>
      <div className="flex items-center gap-4">
        {user?.image ? <Image src={user.image} alt="" width={64} height={64} unoptimized className="size-16 rounded-full object-cover" /> : <div className="flex size-16 items-center justify-center rounded-full bg-red-700 text-xl font-bold text-white">{(user?.name || "U")[0]}</div>}
        <div><p className="font-bold">{user?.name}</p><p className="text-sm text-muted-foreground">{user?.email}</p><p className="text-xs capitalize text-muted-foreground">Role: {role}{user?.premium ? " · Premium 👑" : ""}</p></div>
      </div>
      <label className="block"><span className="mb-1 block text-sm font-semibold">Display name</span><input value={profileName} onChange={e => setProfileName(e.target.value)} className={inputCls} required /></label>
      <label className="block"><span className="mb-1 block text-sm font-semibold">New profile photo (optional)</span><input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={e => setProfileFile(e.target.files?.[0] || null)} className="block w-full text-sm" /></label>
      <button type="submit" disabled={busyId === "profile"} className={btnPrimary}>{busyId === "profile" ? <Loader2 className="size-4 animate-spin" /> : null}Save changes</button>
    </form>
  );

  /* ---------- Vendor products ---------- */
  if (section === "my-products") return (
    <div className="space-y-3">
      <div className="flex justify-end"><Link href="/dashboard/add-product" className={btnPrimary}>Add Product</Link></div>
      {products.length ? products.map(p => (
        <div key={p._id} className="flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-card p-4">
          {p.image ? <Image src={p.image} alt="" width={64} height={64} unoptimized className="size-16 rounded-xl object-cover" /> : <div className="flex size-16 items-center justify-center rounded-xl bg-muted text-2xl">🍕</div>}
          <div className="min-w-0 flex-1">
            <p className="font-bold">{p.name}</p>
            <p className="line-clamp-1 text-sm text-muted-foreground">{p.description}</p>
            <p className="text-sm font-bold text-red-700 dark:text-red-400">{formatMoney(p.price)} <span className="font-medium text-muted-foreground">· {p.category}</span></p>
          </div>
          <StatusBadge status={p.status} />
          <div className="flex gap-2">
            <button type="button" onClick={() => setEditing(p)} className={btnGhost}><Pencil className="size-3.5" />Edit</button>
            <button type="button" disabled={busyId === p._id} onClick={() => { if (confirm(`Delete "${p.name}"?`)) act(p._id, () => api.delete(`/api/products/${p._id}`), "Product deleted"); }} className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-red-200 px-3 text-xs font-semibold text-red-700 hover:bg-red-50 dark:border-red-900"><Trash2 className="size-3.5" />Delete</button>
          </div>
        </div>
      )) : <Empty title="No products yet" text={user?.premium ? "Add your first dish — it will go to admin approval first." : "Premium is required before adding products."} href="/dashboard/add-product" cta="Add Product" />}
      {editing && (
        <form className="space-y-3 rounded-2xl border border-border bg-card p-5" onSubmit={async (e) => {
          e.preventDefault(); const fd = new FormData(e.currentTarget);
          act(editing._id, () => api.put(`/api/products/${editing._id}`, { name: fd.get("name"), description: fd.get("description"), price: fd.get("price"), category: fd.get("category"), image: fd.get("image") }), "Product updated (re-approval required if it was approved)");
          setEditing(null);
        }}>
          <p className="font-bold">Edit: {editing.name}</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <input name="name" defaultValue={editing.name} required className={inputCls} placeholder="Name" />
            <input name="price" type="number" step="0.01" min="0.01" defaultValue={editing.price} required className={inputCls} placeholder="Price" />
            <select name="category" defaultValue={editing.category} className={inputCls}><option>Pizza</option><option>Pizza</option></select>
            <input name="image" defaultValue={editing.image || ""} className={inputCls} placeholder="Image URL" />
          </div>
          <textarea name="description" defaultValue={editing.description} rows={3} className={inputCls + " h-auto py-2"} placeholder="Description" />
          <div className="flex gap-2"><button type="submit" className={btnPrimary}>Save</button><button type="button" onClick={() => setEditing(null)} className={btnGhost}>Cancel</button></div>
        </form>
      )}
    </div>
  );

  if (section === "add-product") {
    if (!user?.premium) return (
      <div className="mx-auto max-w-lg rounded-3xl border border-border bg-card p-8 text-center shadow-sm">
        <Crown className="mx-auto size-12 text-red-700" />
        <h2 className="mt-3 text-2xl font-extrabold">Premium required</h2>
        <p className="mt-2 text-sm text-muted-foreground">To sell on PizzaHub, vendors unlock product creation with a <strong>one-time lifetime Premium payment</strong> — never a subscription. Your email is pre-filled at Stripe checkout, and the server verifies payment before activation (no webhooks).</p>
        <Link href="/dashboard/premium" className={btnPrimary + " mt-5"}>Upgrade to Premium</Link>
      </div>
    );
    return (
      <form className="max-w-2xl space-y-4 rounded-2xl border border-border bg-card p-6" onSubmit={async (e) => {
        e.preventDefault(); setBusyId("create");
        try {
          let image = prodForm.image;
          if (prodFile) image = (await uploadImage(prodFile)).url;
          await api.post("/api/products", { ...prodForm, price: Number(prodForm.price), image });
          toast.add({ title: "Product submitted", description: "It is now pending — an admin must approve it before it appears publicly." });
          router.push("/dashboard/my-products");
        } catch (ex) { toast.add({ type: "error", title: "Could not add product", description: ex.message }); }
        finally { setBusyId(null); }
      }}>
        <p className="text-sm text-muted-foreground">New products start as <strong>pending</strong> and only become public after admin approval. Editing an approved product sends it back for re-approval.</p>
        <label className="block"><span className="mb-1 block text-sm font-semibold">Product name</span><input required value={prodForm.name} onChange={e => setProdForm({ ...prodForm, name: e.target.value })} className={inputCls} placeholder="e.g. Margherita Classic" /></label>
        <label className="block"><span className="mb-1 block text-sm font-semibold">Description</span><textarea required value={prodForm.description} onChange={e => setProdForm({ ...prodForm, description: e.target.value })} rows={3} className={inputCls + " h-auto py-2"} placeholder="Fresh tomatoes, mozzarella, basil…" /></label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block"><span className="mb-1 block text-sm font-semibold">Price (USD)</span><input required type="number" step="0.01" min="0.01" value={prodForm.price} onChange={e => setProdForm({ ...prodForm, price: e.target.value })} className={inputCls} /></label>
          <label className="block"><span className="mb-1 block text-sm font-semibold">Category</span><select value={prodForm.category} onChange={e => setProdForm({ ...prodForm, category: e.target.value })} className={inputCls}><option>Pizza</option><option>Pizza</option></select></label>
        </div>
        <label className="block"><span className="mb-1 block text-sm font-semibold">Product image URL (or upload below)</span><input value={prodForm.image} onChange={e => setProdForm({ ...prodForm, image: e.target.value })} className={inputCls} placeholder="https://…" /></label>
        <label className="block"><span className="mb-1 block text-sm font-semibold">…or upload an image</span><input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={e => setProdFile(e.target.files?.[0] || null)} className="block w-full text-sm" /></label>
        <button type="submit" disabled={busyId === "create"} className={btnPrimary}>{busyId === "create" ? <Loader2 className="size-4 animate-spin" /> : null}Submit for Approval</button>
      </form>
    );
  }

  /* ---------- Premium ---------- */
  if (section === "premium") return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-gradient-to-r from-red-800 via-red-700 to-rose-600 p-8 text-white">
        <p className="flex items-center gap-2 font-bold uppercase tracking-widest text-red-100"><Crown className="size-5" />Vendor Premium</p>
        <h2 className="mt-2 text-3xl font-extrabold">{user?.premium ? "Premium is active 👑" : "One-time payment. Lifetime access."}</h2>
        <p className="mt-2 max-w-xl text-red-100">{user?.premium ? "You can add unlimited products (subject to admin approval). You will never be charged for Premium again." : "Pay once via Stripe Checkout to unlock product creation forever. No monthly or yearly subscription. Your signed-in email is pre-filled at checkout, and the server verifies the payment directly with Stripe — no webhooks."}</p>
        {!user?.premium && (
          <button type="button" disabled={payBusy} onClick={async () => {
            setPayBusy(true);
            try {
              const res = await fetch("/api/checkout_sessions", { method: "POST", credentials: "include" });
              const json = await res.json().catch(() => null);
              if (!res.ok || !json?.data?.url) throw new Error(json?.message || "Failed to create checkout session");
              window.location.href = json.data.url;
            }
            catch (e) { toast.add({ type: "error", title: "Checkout failed", description: e.message }); setPayBusy(false); }
          }} className="mt-5 inline-flex h-12 items-center gap-2 rounded-xl bg-white px-6 font-bold text-red-800 hover:bg-red-50 disabled:opacity-60">
            {payBusy ? <Loader2 className="size-4 animate-spin" /> : <BadgeCheck className="size-4" />}Pay for Premium with Stripe
          </button>
        )}
      </div>
      <div>
        <h3 className="mb-3 font-bold">Payment history</h3>
        {payments.length ? (
          <div className="space-y-2">{payments.map(p => (
            <div key={p._id} className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-card p-4 text-sm">
              <span className="font-bold">{formatMoney(p.amount)} {String(p.currency || "").toUpperCase()}</span>
              <span className="text-muted-foreground">Session: {p.stripeSessionId}</span>
              <StatusBadge status={p.status} />
              <span className="ml-auto text-muted-foreground">{formatDate(p.verifiedAt || p.createdAt)}</span>
            </div>
          ))}</div>
        ) : <p className="text-sm text-muted-foreground">No Premium payments yet.</p>}
      </div>
    </div>
  );

  /* ---------- Admin: users ---------- */
  if (["users", "vendors", "customers"].includes(section)) return (
    <div className="space-y-4">
      <div className="grid gap-3 rounded-2xl border border-border bg-card p-4 sm:grid-cols-3">
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search name or email…" className={inputCls} />
        {section === "users" && (
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className={inputCls}>
            <option value="">All roles</option><option value="customer">Customers</option><option value="vendor">Vendors</option><option value="admin">Admin</option>
          </select>
        )}
        <select value={premiumFilter} onChange={e => setPremiumFilter(e.target.value)} className={inputCls}>
          <option value="">Premium &amp; normal</option><option value="premium">Premium only</option><option value="normal">Normal only</option>
        </select>
      </div>
      {detail && (
        <div className="rounded-2xl border border-border bg-card p-5 text-sm">
          <div className="flex items-start justify-between gap-3">
            <div><p className="text-base font-bold">{detail.name}</p><p className="text-muted-foreground">{detail.email} · {detail.role} · Registered {formatDate(detail.createdAt)}</p>
              <p className="mt-1">{detail.premium ? "Premium 👑 active" : "Not premium"} · {detail.productCount} products · {detail.orderCount} orders</p></div>
            <button type="button" onClick={() => setDetail(null)} className={btnGhost}><X className="size-3.5" />Close</button>
          </div>
        </div>
      )}
      <div className="overflow-x-auto rounded-2xl border border-border">
        <table className="w-full min-w-[640px] bg-card text-left text-sm">
          <thead className="bg-muted/60 text-xs uppercase text-muted-foreground"><tr>{["User", "Role", "Premium", "Registered", ""].map(h => <th key={h} className="px-4 py-3">{h}</th>)}</tr></thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id} className="border-t border-border">
                <td className="px-4 py-3"><span className="flex items-center gap-3">{u.image ? <Image src={u.image} alt="" width={32} height={32} unoptimized className="size-8 rounded-full object-cover" /> : <span className="flex size-8 items-center justify-center rounded-full bg-red-700/10 font-bold text-red-700">{(u.name || "U")[0]}</span>}<span><span className="block font-semibold">{u.name}</span><span className="block text-xs text-muted-foreground">{u.email}</span></span></span></td>
                <td className="px-4 py-3 capitalize">{u.role}</td>
                <td className="px-4 py-3">{u.premium ? <Badge className="bg-red-700 text-white hover:bg-red-700">Premium 👑</Badge> : <span className="text-muted-foreground">—</span>}</td>
                <td className="px-4 py-3 text-muted-foreground">{formatDate(u.createdAt)}</td>
                <td className="px-4 py-3 text-right"><button type="button" onClick={async () => setDetail(await api.get(`/api/admin/users/${u.id}`))} className={btnGhost}>View</button></td>
              </tr>
            ))}
            {!users.length && <tr><td colSpan={5} className="px-4 py-10 text-center text-muted-foreground">No users match these filters.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );

  /* ---------- Admin: approvals / all products ---------- */
  if (section === "approvals" || section === "all-products") return (
    <div className="space-y-4">
      {section === "all-products" && (
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className={inputCls + " max-w-xs"}>
          <option value="">All statuses</option><option value="pending">Pending</option><option value="approved">Approved</option><option value="rejected">Rejected</option>
        </select>
      )}
      {products.length ? products.map(p => (
        <div key={p._id} className="flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-card p-4">
          {p.image ? <Image src={p.image} alt="" width={64} height={64} unoptimized className="size-16 rounded-xl object-cover" /> : <div className="flex size-16 items-center justify-center rounded-xl bg-muted text-2xl">🍕</div>}
          <div className="min-w-0 flex-1">
            <p className="font-bold">{p.name}</p>
            <p className="line-clamp-1 text-sm text-muted-foreground">{p.description}</p>
            <p className="text-xs text-muted-foreground">Vendor: {p.vendorName} ({p.vendorEmail}) · {formatMoney(p.price)} · {p.category} · {formatDate(p.createdAt)}</p>
          </div>
          <StatusBadge status={p.status} />
          <div className="flex gap-2">
            {p.status !== "approved" && <button type="button" disabled={busyId === p._id} onClick={() => act(p._id, () => api.patch(`/api/admin/products/${p._id}/status`, { status: "approved" }), "Product approved")} className={btnGhost}>Approve</button>}
            {p.status !== "rejected" && <button type="button" disabled={busyId === p._id} onClick={() => act(p._id, () => api.patch(`/api/admin/products/${p._id}/status`, { status: "rejected" }), "Product rejected")} className="inline-flex h-9 items-center rounded-lg border border-red-200 px-3 text-xs font-semibold text-red-700 hover:bg-red-50 dark:border-red-900">Reject</button>}
          </div>
        </div>
      )) : <Empty title={section === "approvals" ? "Nothing awaiting approval" : "No products found"} text={section === "approvals" ? "New vendor products will appear here for review." : "Try a different status filter."} />}
    </div>
  );

  /* ---------- Admin: all orders ---------- */
  if (section === "all-orders") return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search product or customer email…" className={inputCls} />
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className={inputCls}>
          <option value="">All statuses</option><option>pending</option><option>accepted</option><option>completed</option><option>cancelled</option>
        </select>
      </div>
      {orders.length ? orders.map(o => <OrderCard key={o._id} order={o} />) : <Empty title="No orders found" text="Orders across the whole marketplace will appear here." />}
    </div>
  );

  /* ---------- Admin: payments ---------- */
  if (section === "payments") return (
    <div className="overflow-x-auto rounded-2xl border border-border">
      <table className="w-full min-w-[720px] bg-card text-left text-sm">
        <thead className="bg-muted/60 text-xs uppercase text-muted-foreground"><tr>{["Vendor", "Amount", "Stripe Session", "Status", "Premium", "Date"].map(h => <th key={h} className="px-4 py-3">{h}</th>)}</tr></thead>
        <tbody>
          {payments.map(p => (
            <tr key={p._id} className="border-t border-border">
              <td className="px-4 py-3"><span className="block font-semibold">{p.userName || "Vendor"}</span><span className="block text-xs text-muted-foreground">{p.userEmail}</span></td>
              <td className="px-4 py-3 font-bold">{formatMoney(p.amount)} {String(p.currency || "").toUpperCase()}</td>
              <td className="max-w-[180px] truncate px-4 py-3 text-xs text-muted-foreground" title={p.stripeSessionId}>{p.stripeSessionId}</td>
              <td className="px-4 py-3"><StatusBadge status={p.status} /></td>
              <td className="px-4 py-3">{p.premiumActivated ? "Activated 👑" : "—"}</td>
              <td className="px-4 py-3 text-muted-foreground">{formatDate(p.verifiedAt || p.createdAt)}</td>
            </tr>
          ))}
          {!payments.length && <tr><td colSpan={6} className="px-4 py-10 text-center text-muted-foreground">No Premium payments recorded yet.</td></tr>}
        </tbody>
      </table>
    </div>
  );

  /* ---------- Admin: settings ---------- */
  if (section === "settings") return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="rounded-2xl border border-border bg-card p-6">
        <h3 className="flex items-center gap-2 font-bold"><ShieldCheck className="size-5 text-red-700" />Creating an Admin</h3>
        <p className="mt-2 text-sm text-muted-foreground">Admins are never created through signup. Register a normal account, then in MongoDB (<code>pizzahub.user</code>) run:</p>
        <pre className="mt-3 overflow-x-auto rounded-xl bg-muted p-4 text-xs">{`db.user.updateOne(
  { email: "you@example.com" },
  { $set: { role: "admin" } }
)`}</pre>
        <p className="mt-2 text-sm text-muted-foreground">Refresh the page — the admin sidebar appears immediately.</p>
      </div>
      <div className="rounded-2xl border border-border bg-card p-6">
        <h3 className="font-bold">Platform configuration</h3>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
          <li>All APIs: existing Express server (no Next.js API routes).</li>
          <li>Premium: Stripe Checkout + server-side verification. <strong>No webhooks.</strong></li>
          <li>Images: ImgBB via the Express server (key stays server-side).</li>
          <li>MongoDB: one reused client/pool for Better Auth + APIs.</li>
          <li>Google OAuth redirect must point at the Express server: <code>/api/auth/callback/google</code>.</li>
        </ul>
      </div>
    </div>
  );

  return <Empty title="Section not available" text="This dashboard section is not configured for your role." />;
}
