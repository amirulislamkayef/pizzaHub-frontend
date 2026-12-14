"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Image from "next/image";
import {
  BadgeDollarSign, Crown, Home, LayoutDashboard, LogOut, Menu, Package, PlusCircle,
  Settings, ShoppingBag, ShieldCheck, Users, UserCheck, UserRound, X, ClipboardList, ImagePlus,
} from "lucide-react";
import { authClient, useSession } from "@/lib/auth-client";
import { api } from "@/lib/api";
import ThemeToggle from "@/components/ThemeToggle";
import { cn } from "@/lib/utils";

const NAV = {
  customer: [
    { label: "Overview", href: "/dashboard", icon: Home },
    { label: "My Orders", href: "/dashboard/my-orders", icon: ShoppingBag },
    { label: "Profile Settings", href: "/dashboard/profile", icon: Settings },
  ],
  vendor: [
    { label: "Overview", href: "/dashboard", icon: Home },
    { label: "My Products", href: "/dashboard/my-products", icon: Package },
    { label: "Add Product", href: "/dashboard/add-product", icon: PlusCircle },
    { label: "Incoming Orders", href: "/dashboard/incoming-orders", icon: ClipboardList },
    { label: "Premium Status", href: "/dashboard/premium", icon: Crown },
    { label: "Profile Settings", href: "/dashboard/profile", icon: Settings },
  ],
  admin: [
    { label: "Overview", href: "/dashboard", icon: Home },
    { label: "All Users", href: "/dashboard/users", icon: Users },
    { label: "All Vendors", href: "/dashboard/vendors", icon: UserCheck },
    { label: "All Customers", href: "/dashboard/customers", icon: UserRound },
    { label: "Product Approvals", href: "/dashboard/approvals", icon: ShieldCheck },
    { label: "All Products", href: "/dashboard/all-products", icon: Package },
    { label: "All Orders", href: "/dashboard/all-orders", icon: ClipboardList },
    { label: "Payment Records", href: "/dashboard/payments", icon: BadgeDollarSign },
    { label: "Settings", href: "/dashboard/settings", icon: Settings },
    { label: "Profile Settings", href: "/dashboard/profile", icon: ImagePlus },
  ],
};
const TITLES = {
  "/dashboard": "Overview", "/dashboard/my-orders": "My Orders", "/dashboard/profile": "Profile Settings",
  "/dashboard/my-products": "My Products", "/dashboard/add-product": "Add Product",
  "/dashboard/incoming-orders": "Incoming Orders", "/dashboard/premium": "Premium Status",
  "/dashboard/users": "All Users", "/dashboard/vendors": "All Vendors", "/dashboard/customers": "All Customers",
  "/dashboard/approvals": "Product Approvals", "/dashboard/all-products": "All Products",
  "/dashboard/all-orders": "All Orders", "/dashboard/payments": "Payment Records", "/dashboard/settings": "Settings",
};

export default function DashboardLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [me, setMe] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const user = me || session?.user;

  useEffect(() => {
    if (!isPending && !session?.user) router.push("/sign-in");
  }, [isPending, session, router]);

  useEffect(() => {
    if (session?.user) api.get("/api/me").then(setMe).catch(() => {});
  }, [session?.user]);

  useEffect(() => {
    // Close the mobile drawer whenever the route changes.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMobileOpen(false);
  }, [pathname]);

  if (isPending || !user) {
    return <main className="flex min-h-[60vh] items-center justify-center"><div className="size-10 animate-spin rounded-full border-4 border-red-700/30 border-t-red-700" /></main>;
  }
  const role = user.role || "customer";
  const nav = NAV[role] || NAV.customer;
  const logout = async () => { await authClient.signOut(); router.push("/sign-in"); router.refresh(); };

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 border-b border-border px-5 py-4">
        {user.image
          ? <Image src={user.image} alt="" width={40} height={40} unoptimized className="size-10 rounded-full object-cover" />
          : <div className="flex size-10 items-center justify-center rounded-full bg-red-700 font-bold text-white">{(user.name || "U")[0]?.toUpperCase()}</div>}
        <div className="min-w-0">
          <p className="truncate text-sm font-bold">{user.name}</p>
          <p className="truncate text-xs text-muted-foreground">{user.email}</p>
          <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-red-700/10 px-2 py-0.5 text-[11px] font-bold capitalize text-red-700 dark:text-red-300">
            {role}{user.premium && role === "vendor" ? " · Premium 👑" : ""}
          </span>
        </div>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto p-3" aria-label="Dashboard">
        {nav.map((item) => {
          const active = pathname === item.href;
          return (
            <Link key={item.href} href={item.href}
              className={cn("flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                active ? "bg-gradient-to-r from-red-700 to-rose-600 text-white shadow" : "text-muted-foreground hover:bg-muted hover:text-foreground")}>
              <item.icon className="size-4 shrink-0" />{item.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-border p-3">
        <Link href="/" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-muted"><Home className="size-4" />Back to store</Link>
        <button type="button" onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"><LogOut className="size-4" />Logout</button>
      </div>
    </div>
  );

  return (
    <div className="mx-auto flex w-full max-w-[1400px] gap-0 lg:gap-6 lg:px-6 lg:py-6">
      <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-72 shrink-0 overflow-hidden rounded-2xl border border-border bg-card lg:block">{sidebar}</aside>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-3 border-b border-border bg-card px-4 py-3 lg:rounded-t-2xl lg:border lg:border-b-0">
          <button type="button" onClick={() => setMobileOpen(true)} aria-label="Open menu" className="inline-flex size-9 items-center justify-center rounded-lg border border-border lg:hidden"><Menu className="size-5" /></button>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-lg font-extrabold sm:text-xl">{TITLES[pathname] || "Dashboard"}</h1>
            <p className="text-xs capitalize text-muted-foreground">{role} dashboard</p>
          </div>
          <ThemeToggle />
          <span className="hidden items-center gap-1.5 rounded-full bg-muted px-3 py-1.5 text-xs font-semibold sm:inline-flex"><LayoutDashboard className="size-3.5" />{role}</span>
        </div>
        <div className="bg-background p-4 sm:p-6 lg:rounded-b-2xl lg:border lg:border-t-0 lg:bg-card/60">{children}</div>
      </div>
      {mobileOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 max-w-[85vw] bg-card shadow-xl">
            <button type="button" onClick={() => setMobileOpen(false)} aria-label="Close menu" className="absolute right-3 top-3 z-10 inline-flex size-8 items-center justify-center rounded-full border border-border bg-background"><X className="size-4" /></button>
            {sidebar}
          </aside>
        </div>
      )}
    </div>
  );
}
