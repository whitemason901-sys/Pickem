"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { Logo } from "./Logo";
import { nav, site } from "@/content/site";

/**
 * Transparent over a page's hero image, settling onto a soft ivory bar once
 * the visitor scrolls. Pages without a [data-hero] element get the solid bar.
 */
export function SiteHeader() {
  const pathname = usePathname();
  const [overHero, setOverHero] = useState(true);
  const [hasHero, setHasHero] = useState(true);
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const firstLink = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const hero = document.querySelector("[data-hero]");
    setHasHero(!!hero);
    const onScroll = () => setOverHero(window.scrollY < 48);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  // Close the menu on navigation.
  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    firstLink.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        menuButton.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const transparent = hasHero && overHero && !open;
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,padding] duration-700 ease-[var(--ease-soft)] ${
          transparent
            ? "bg-transparent py-5 md:py-7"
            : "bg-ivory/90 py-2.5 shadow-[0_1px_0_rgba(56,91,112,0.08),0_12px_40px_-24px_rgba(34,56,74,0.25)] backdrop-blur-md md:py-3"
        }`}
      >
        {transparent && (
          <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-navy/35 to-transparent" />
        )}
        <div className="relative mx-auto flex max-w-[1320px] items-center justify-between px-6 sm:px-10 lg:px-14">
          <Logo size="sm" tone={transparent ? "ivory" : "navy"} />

          <nav aria-label="Main" className="hidden items-center gap-9 lg:flex">
            <ul className="flex items-center gap-8">
              {nav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isActive(item.href) ? "page" : undefined}
                    className={`relative py-2 text-[0.8rem] font-medium tracking-[0.08em] transition-colors duration-300 after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:transition-transform after:duration-500 after:ease-[var(--ease-soft)] hover:after:scale-x-100 aria-[current=page]:after:scale-x-100 ${
                      transparent
                        ? "text-ivory/90 after:bg-ivory hover:text-ivory"
                        : "text-charcoal after:bg-deep hover:text-deep"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              href="/contact"
              className={`rounded-full px-6 py-2.5 text-[0.78rem] font-semibold tracking-[0.08em] transition-all duration-500 ${
                transparent
                  ? "bg-ivory/95 text-navy hover:bg-white"
                  : "bg-deep text-ivory hover:bg-navy"
              }`}
            >
              Get in Touch
            </Link>
          </nav>

          <button
            ref={menuButton}
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            className={`flex items-center gap-3 rounded-full py-2 pl-3 text-[0.75rem] font-semibold uppercase tracking-[0.2em] lg:hidden ${
              transparent ? "text-ivory" : "text-navy"
            }`}
          >
            <span>{open ? "Close" : "Menu"}</span>
            <span aria-hidden className="relative block h-3 w-6">
              <span className={`absolute left-0 top-0 h-px w-6 bg-current transition-transform duration-500 ${open ? "translate-y-1.5 rotate-45" : ""}`} />
              <span className={`absolute bottom-0 left-0 h-px bg-current transition-all duration-500 ${open ? "w-6 -translate-y-1.5 -rotate-45" : "w-4"}`} />
            </span>
          </button>
        </div>
      </header>

      {/* Mobile menu */}
      <div
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        hidden={!open}
        className="fixed inset-0 z-40 overflow-y-auto bg-ivory lg:hidden"
      >
        <div aria-hidden className="pointer-events-none absolute -right-24 top-24 size-[420px] rounded-full bg-powder/70 blur-3xl" />
        <nav aria-label="Mobile" className="relative flex min-h-full flex-col px-8 pb-12 pt-32">
          <ul className="space-y-1">
            {nav.map((item, i) => (
              <li key={item.href} className={open ? "animate-rise" : ""} style={{ ["--rise-delay" as string]: `${i * 60}ms` }}>
                <Link
                  ref={i === 0 ? firstLink : undefined}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className="display block py-2 text-[2.6rem] aria-[current=page]:italic aria-[current=page]:text-deep"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-auto space-y-5 pt-12">
            <Link href="/contact" onClick={() => setOpen(false)} className="inline-flex rounded-full bg-deep px-7 py-3.5 text-[0.82rem] font-semibold tracking-[0.06em] text-ivory">
              Get in Touch
            </Link>
            <div className="space-y-1 text-sm text-slate">
              <a className="block" href={site.phoneHref}>{site.phone}</a>
              <a className="block" href={`mailto:${site.email}`}>{site.email}</a>
            </div>
          </div>
          <button type="button" onClick={() => setOpen(false)} className="sr-only focus:not-sr-only focus:absolute focus:right-6 focus:top-6">
            <X aria-hidden className="size-5" /> Close menu
          </button>
        </nav>
      </div>
    </>
  );
}
