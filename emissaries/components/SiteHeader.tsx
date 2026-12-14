"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Logo } from "./Logo";
import { nav, site } from "@/content/site";

/** Frosted, translucent bar with a hairline edge, in the manner of Apple's global nav. */
export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const firstLink = useRef<HTMLAnchorElement>(null);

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

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 border-b border-deep/10 bg-ivory/80 backdrop-blur-xl backdrop-saturate-150">
        <div className="mx-auto flex h-[72px] max-w-[1180px] items-center justify-between px-6 sm:px-10">
          <Logo size="sm" />

          <nav aria-label="Main" className="hidden items-center gap-8 lg:flex">
            <ul className="flex items-center gap-7">
              {nav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isActive(item.href) ? "page" : undefined}
                    className="text-[0.85rem] text-charcoal/80 transition-colors hover:text-navy aria-[current=page]:font-medium aria-[current=page]:text-navy"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
            <span aria-hidden className="h-5 w-px bg-deep/20" />
            <Link href="/contact" className="rounded-full bg-deep px-4 py-1.5 text-[0.82rem] font-medium text-ivory transition-colors hover:bg-navy">
              Get in Touch
            </Link>
          </nav>

          <button
            ref={menuButton}
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="relative flex size-10 items-center justify-center text-navy lg:hidden"
          >
            <span aria-hidden className={`absolute h-[1.5px] w-5 bg-current transition-transform duration-300 ${open ? "rotate-45" : "-translate-y-[4px]"}`} />
            <span aria-hidden className={`absolute h-[1.5px] w-5 bg-current transition-transform duration-300 ${open ? "-rotate-45" : "translate-y-[4px]"}`} />
          </button>
        </div>
      </header>

      <div id="mobile-menu" role="dialog" aria-modal="true" aria-label="Menu" hidden={!open} className="fixed inset-0 z-40 overflow-y-auto bg-ivory lg:hidden">
        <nav aria-label="Mobile" className="flex min-h-full flex-col px-8 pb-12 pt-28">
          <ul>
            {nav.map((item, i) => (
              <li key={item.href} className={`border-b border-deep/10 ${open ? "animate-rise" : ""}`} style={{ ["--rise-delay" as string]: `${i * 40}ms` }}>
                <Link
                  ref={i === 0 ? firstLink : undefined}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className="display block py-4 text-[2rem] aria-[current=page]:text-tide"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-auto space-y-5 pt-12">
            <Link href="/contact" onClick={() => setOpen(false)} className="inline-flex rounded-full bg-deep px-6 py-3 font-medium text-ivory">
              Get in Touch
            </Link>
            <div className="space-y-1 text-slate">
              <a className="block" href={site.phoneHref}>{site.phone}</a>
              <a className="block" href={`mailto:${site.email}`}>{site.email}</a>
            </div>
          </div>
        </nav>
      </div>
    </>
  );
}
