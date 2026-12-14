"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown, LayoutDashboard, LogOut, Menu, Settings, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { authClient, useSession } from "@/lib/auth-client";
import ThemeToggle from "@/components/ThemeToggle";

const initials = (n) => (n || "U").trim().split(/\s+/).slice(0, 2).map((p) => p[0]).join("").toUpperCase();

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [open, setOpen] = useState(false);
  const user = session?.user;
  const links = [
    { label: "Home", href: "/" },
    { label: "Browse Pizza", href: "/browse-pizza" },
    ...(user ? [{ label: "Dashboard", href: "/dashboard" }] : []),
  ];
  const logout = async () => { await authClient.signOut(); router.push("/sign-in"); router.refresh(); };
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5">
          <Image src="/images/logoo.png" alt="PizzaHub" width={36} height={36} className="size-9 rounded-lg object-contain" priority unoptimized />
          <span className="text-xl font-extrabold tracking-tight">Pizza<span className="text-red-700 dark:text-red-400">Hub</span></span>
        </Link>
        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className={cn("rounded-lg px-3 py-2 text-sm font-medium",
              pathname === l.href ? "bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300" : "text-muted-foreground hover:bg-muted hover:text-foreground")}>{l.label}</Link>
          ))}
        </nav>
        <div className="hidden items-center gap-2 md:flex">
          <ThemeToggle />
          {!isPending && (user ? (
            <DropdownMenu>
              <DropdownMenuTrigger className="flex items-center gap-2 rounded-full border border-border py-1 pr-3 pl-1 text-sm font-medium hover:bg-muted">
                <Avatar size="sm"><AvatarImage src={user.image || ""} alt={user.name} /><AvatarFallback>{initials(user.name)}</AvatarFallback></Avatar>
                <span className="max-w-32 truncate">{user.name}</span><ChevronDown className="size-4" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="flex flex-col"><span className="truncate text-sm font-semibold">{user.name}</span>
                    <span className="text-xs font-normal capitalize text-muted-foreground">{user.role}{user.premium ? " · Premium" : ""}</span></DropdownMenuLabel>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem render={<Link href="/dashboard" />}><LayoutDashboard className="size-4" />Dashboard</DropdownMenuItem>
                <DropdownMenuItem render={<Link href="/dashboard/profile" />}><Settings className="size-4" />Profile Settings</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive" onClick={logout}><LogOut className="size-4" />Logout</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <>
              <Link href="/sign-in" className={buttonVariants({ variant: "ghost", size: "sm" })}>Sign In</Link>
              <Link href="/sign-up" className={cn(buttonVariants({ size: "sm" }), "bg-red-700 text-white hover:bg-red-800")}>Sign Up</Link>
            </>
          ))}
        </div>
        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <button type="button" onClick={() => setOpen(!open)} aria-label="Toggle menu" className="inline-flex size-9 items-center justify-center rounded-lg border border-border">
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>
      {open && (
        <div className="border-t border-border px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-1">
            {links.map((l) => <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-muted">{l.label}</Link>)}
            {user ? (
              <>
                <Link href="/dashboard/profile" onClick={() => setOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-muted">Profile Settings</Link>
                <button type="button" onClick={logout} className="rounded-lg px-3 py-2 text-left text-sm font-medium text-red-600 hover:bg-muted">Logout</button>
              </>
            ) : (
              <>
                <Link href="/sign-in" onClick={() => setOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-muted">Sign In</Link>
                <Link href="/sign-up" onClick={() => setOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-muted">Sign Up</Link>
              </>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
