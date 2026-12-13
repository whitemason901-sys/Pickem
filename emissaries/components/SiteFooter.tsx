import Link from "next/link";
import { Logo } from "./Logo";
import { SocialIcon } from "./SocialIcon";
import { Wave } from "./Wave";
import { nav, site } from "@/content/site";

export function SiteFooter() {
  const year = new Date().getFullYear();
  return (
    <footer className="relative mt-auto bg-ivory">
      <Wave fill="#22384a" />
      <div className="bg-navy text-ivory/80">
        <div className="mx-auto grid max-w-[1320px] gap-14 px-6 pb-12 pt-10 sm:px-10 md:grid-cols-12 lg:px-14">
          <div className="md:col-span-4">
            <Logo size="md" tone="ivory" />
            <p className="mt-6 max-w-sm font-serif text-2xl italic leading-snug text-ivory/90">
              A softer, more thoughtful approach to finding home.
            </p>
            <ul className="mt-8 flex gap-3">
              {site.social.map((s) => (
                <li key={s.label}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${s.label} (opens in a new tab)`}
                    className="flex size-10 items-center justify-center rounded-full border border-ivory/25 text-ivory/80 transition-colors duration-300 hover:border-sky hover:text-sky"
                  >
                    <SocialIcon name={s.icon} />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <nav aria-label="Footer" className="md:col-span-2">
            <p className="mb-5 text-[0.68rem] font-semibold uppercase tracking-[0.28em] text-sky">Explore</p>
            <ul className="space-y-3 text-sm">
              {nav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="transition-colors hover:text-ivory">{item.label}</Link>
                </li>
              ))}
              <li><Link href="/properties" className="transition-colors hover:text-ivory">Properties</Link></li>
            </ul>
          </nav>

          <div className="md:col-span-3">
            <p className="mb-5 text-[0.68rem] font-semibold uppercase tracking-[0.28em] text-sky">Visit</p>
            <address className="space-y-1 text-sm not-italic leading-relaxed">
              <span className="block">{site.address.street}</span>
              <span className="block">{site.address.city}, {site.address.region} {site.address.postalCode}</span>
            </address>
            <ul className="mt-4 space-y-1 text-sm">
              {site.hours.map((h) => <li key={h}>{h}</li>)}
            </ul>
          </div>

          <div className="md:col-span-3">
            <p className="mb-5 text-[0.68rem] font-semibold uppercase tracking-[0.28em] text-sky">Talk with us</p>
            <ul className="space-y-2 text-sm">
              <li><a href={site.phoneHref} className="transition-colors hover:text-ivory">{site.phone}</a></li>
              <li><a href={`mailto:${site.email}`} className="transition-colors hover:text-ivory">{site.email}</a></li>
            </ul>
            <Link href="/contact" className="mt-7 inline-flex rounded-full border border-ivory/30 px-6 py-2.5 text-[0.78rem] font-semibold tracking-[0.08em] text-ivory transition-colors duration-300 hover:border-ivory hover:bg-ivory hover:text-navy">
              Get in Touch
            </Link>
          </div>
        </div>
        <div className="mx-auto max-w-[1320px] px-6 sm:px-10 lg:px-14">
        <div className="flex flex-col gap-3 border-t border-ivory/10 py-7 text-xs text-ivory/55 md:flex-row md:items-center md:justify-between">
          <p>© {year} {site.name}. All rights reserved. {site.license}.</p>
          <p className="flex items-center gap-2">
            <span aria-hidden className="inline-block border border-current px-1 text-[0.6rem] leading-tight">⌂</span>
            Equal Housing Opportunity
          </p>
        </div>
        </div>
      </div>
    </footer>
  );
}
