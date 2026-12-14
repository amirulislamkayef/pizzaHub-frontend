import React, { Suspense } from "react";
import CurrentYear from "@/components/CurrentYear";
import Image from "next/image";
import Link from "next/link";
import { Clock, Mail, MapPin, Phone } from "lucide-react";

const QUICK_LINKS = [
  { label: "Home", href: "/" },
  { label: "Browse Pizza", href: "/browse-pizza" },
  { label: "My Orders", href: "/dashboard/my-orders" },
  { label: "Dashboard", href: "/dashboard" },
];

const ACCOUNT_LINKS = [
  { label: "Sign In", href: "/sign-in" },
  { label: "Sign Up", href: "/sign-up" },
  { label: "Dashboard", href: "/dashboard" },
  { label: "Profile Settings", href: "/dashboard/profile" },
];

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-border bg-background text-foreground">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 transition-opacity hover:opacity-90"
            >
              <Image
                src="/images/logoo.png"
              unoptimized
                alt="PizzaHub Logo"
                width={36}
                height={36}
                className="size-9 rounded-lg object-contain"
              />
              <span className="text-xl font-bold tracking-tight">
                Pizza<span className="text-orange-600">Hub</span>
              </span>
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
              Wood-fired artisan pizzas, fresh ingredients, and fast delivery
              straight from our oven to your table.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-semibold tracking-wide text-foreground uppercase">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-2.5">
              {QUICK_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-orange-600"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Account */}
          <div>
            <h3 className="text-sm font-semibold tracking-wide text-foreground uppercase">
              Account
            </h3>
            <ul className="mt-4 space-y-2.5">
              {ACCOUNT_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-orange-600"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Hours */}
          <div>
            <h3 className="text-sm font-semibold tracking-wide text-foreground uppercase">
              Visit &amp; Contact
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 size-4 shrink-0 text-orange-600" />
                <span>123 Crust Avenue, Food District</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="size-4 shrink-0 text-orange-600" />
                <span>+1 (555) 234-5678</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="size-4 shrink-0 text-orange-600" />
                <span>hello@pizzahub.com</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="size-4 shrink-0 text-orange-600" />
                <span>Daily: 11:00 AM – 11:00 PM</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row">
          <p>&copy; <Suspense fallback="2026"><CurrentYear /></Suspense> PizzaHub. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link
              href="/privacy"
              className="transition-colors hover:text-foreground"
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms"
              className="transition-colors hover:text-foreground"
            >
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
