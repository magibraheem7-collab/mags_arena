"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { Menu, X, User, LayoutDashboard, LogOut, CalendarDays } from "lucide-react";
import Logo from "./Logo";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/book", label: "Book Now" },
  { href: "/contact", label: "Contact" },
];

export default function Navbar() {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-50 border-b border-gray-100 bg-white/80 backdrop-blur-lg">
      <nav className="container-page flex h-16 items-center justify-between">
        <Logo />

        <div className="hidden items-center gap-1 md:flex">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-semibold transition",
                isActive(item.href)
                  ? "bg-brand/15 text-brand-700"
                  : "text-ink-light hover:bg-gray-50 hover:text-ink"
              )}
            >
              {item.label}
            </Link>
          ))}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          {status === "loading" ? (
            <div className="h-9 w-24 animate-pulse rounded-full bg-gray-100" />
          ) : session ? (
            <div className="relative">
              <button
                onClick={() => setMenu((v) => !v)}
                className="flex items-center gap-2 rounded-full border border-gray-200 py-1.5 pl-1.5 pr-3 transition hover:border-gray-300"
              >
                <span className="grid h-7 w-7 place-items-center rounded-full bg-brand text-xs font-bold text-ink">
                  {session.user?.name?.[0]?.toUpperCase() ??
                    session.user?.email?.[0]?.toUpperCase() ??
                    "U"}
                </span>
                <span className="max-w-[100px] truncate text-sm font-semibold text-ink">
                  {session.user?.name ?? "Account"}
                </span>
              </button>
              {menu && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setMenu(false)}
                  />
                  <div className="absolute right-0 z-20 mt-2 w-56 overflow-hidden rounded-2xl border border-gray-100 bg-white p-1.5 shadow-soft">
                    <div className="px-3 py-2">
                      <p className="truncate text-sm font-semibold text-ink">
                        {session.user?.name}
                      </p>
                      <p className="truncate text-xs text-ink-muted">
                        {session.user?.email}
                      </p>
                    </div>
                    <div className="my-1 h-px bg-gray-100" />
                    <Link
                      href="/dashboard"
                      onClick={() => setMenu(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-ink-light hover:bg-gray-50"
                    >
                      <CalendarDays className="h-4 w-4" /> My Bookings
                    </Link>
                    {session.user?.role === "ADMIN" && (
                      <Link
                        href="/admin"
                        onClick={() => setMenu(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-ink-light hover:bg-gray-50"
                      >
                        <LayoutDashboard className="h-4 w-4" /> Admin Dashboard
                      </Link>
                    )}
                    <button
                      onClick={() => signOut({ callbackUrl: "/" })}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                    >
                      <LogOut className="h-4 w-4" /> Sign out
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <Link href="/login" className="btn-outline">
              <User className="h-4 w-4" /> Login
            </Link>
          )}
          <Link href="/book" className="btn-primary">
            Book Now
          </Link>
        </div>

        <button
          className="grid h-10 w-10 place-items-center rounded-xl border border-gray-200 md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {open && (
        <div className="border-t border-gray-100 bg-white md:hidden">
          <div className="container-page flex flex-col gap-1 py-4">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "rounded-xl px-4 py-3 text-sm font-semibold",
                  isActive(item.href)
                    ? "bg-brand/15 text-brand-700"
                    : "text-ink-light hover:bg-gray-50"
                )}
              >
                {item.label}
              </Link>
            ))}
            <div className="my-2 h-px bg-gray-100" />
            {session ? (
              <>
                <Link
                  href="/dashboard"
                  onClick={() => setOpen(false)}
                  className="rounded-xl px-4 py-3 text-sm font-semibold text-ink-light hover:bg-gray-50"
                >
                  My Bookings
                </Link>
                {session.user?.role === "ADMIN" && (
                  <Link
                    href="/admin"
                    onClick={() => setOpen(false)}
                    className="rounded-xl px-4 py-3 text-sm font-semibold text-ink-light hover:bg-gray-50"
                  >
                    Admin Dashboard
                  </Link>
                )}
                <button
                  onClick={() => signOut({ callbackUrl: "/" })}
                  className="rounded-xl px-4 py-3 text-left text-sm font-semibold text-red-600 hover:bg-red-50"
                >
                  Sign out
                </button>
              </>
            ) : (
              <Link
                href="/login"
                onClick={() => setOpen(false)}
                className="btn-outline w-full"
              >
                Login
              </Link>
            )}
            <Link
              href="/book"
              onClick={() => setOpen(false)}
              className="btn-primary mt-1 w-full"
            >
              Book Now
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
