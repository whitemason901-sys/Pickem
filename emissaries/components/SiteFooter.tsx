import Link from "next/link";
import { Logo } from "./Logo";
import { SocialIcon } from "./SocialIcon";
import { nav, site } from "@/content/site";

/** Light, small and ruled, in the manner of Apple's footer. */
export function SiteFooter() {
  const year = new Date().getFullYear();
  const heading = "mb-4 text-[0.75rem] font-semibold text-navy";
  const link = "text-slate transition-colors hover:text-navy hover:underline underline-offset-4";
  return (
    <footer className="mt-auto border-t border-deep/15 bg-ice text-[0.85rem]">
      <div className="mx-auto max-w-[1180px] px-6 sm:px-10">
        <div className="grid gap-12 py-14 md:grid-cols-12">
          <div className="md:col-span-4">
            <Logo size="md" />
            <p className="mt-6 max-w-xs text-slate">A softer, more thoughtful approach to finding home.</p>
          </div>
          <nav aria-label="Footer" className="md:col-span-2">
            <p className={heading}>Explore</p>
            <ul className="space-y-2.5">
              {nav.map((item) => (
                <li key={item.href}><Link href={item.href} className={link}>{item.label}</Link></li>
              ))}
            </ul>
          </nav>
          <div className="md:col-span-3">
            <p className={heading}>Visit</p>
            <address className="not-italic text-slate">
              {site.address.street}<br />
              {site.address.city}, {site.address.region} {site.address.postalCode}
            </address>
            <ul className="mt-4 space-y-1 text-slate">
              {site.hours.map((h) => <li key={h}>{h}</li>)}
            </ul>
          </div>
          <div className="md:col-span-3">
            <p className={heading}>Talk with us</p>
            <ul className="space-y-2.5">
              <li><a href={site.phoneHref} className={link}>{site.phone}</a></li>
              <li><a href={`mailto:${site.email}`} className={link}>{site.email}</a></li>
            </ul>
            <ul className="mt-6 flex gap-2">
              {site.social.map((s) => (
                <li key={s.label}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${s.label} (opens in a new tab)`}
                    className="flex size-9 items-center justify-center rounded-full border border-deep/20 text-deep transition-colors hover:bg-deep hover:text-ivory"
                  >
                    <SocialIcon name={s.icon} className="size-4" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="flex flex-col gap-2 border-t border-deep/15 py-6 text-[0.78rem] text-slate md:flex-row md:justify-between">
          <p>© {year} {site.name}. All rights reserved. {site.license}.</p>
          <p>Equal Housing Opportunity</p>
        </div>
      </div>
    </footer>
  );
}
