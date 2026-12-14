import Link from "next/link";
import { Logo } from "./Logo";
import { SocialIcon } from "./SocialIcon";
import { EmailLink, PhoneLink, Placeholder } from "./Placeholder";
import { nav, site } from "@/content/site";

/** Small and ruled, on the darkest colour in the palette. */
export function SiteFooter() {
  const year = new Date().getFullYear();
  const heading = "mb-4 text-[0.75rem] font-semibold text-clarity";
  const link = "text-clarity/75 transition-colors hover:text-serenity hover:underline underline-offset-4";
  return (
    <footer className="mt-auto bg-integrity text-[0.85rem] text-clarity/75">
      <div className="mx-auto max-w-[1180px] px-6 sm:px-10">
        <div className="grid gap-12 py-14 md:grid-cols-12">
          <div className="md:col-span-4">
            <Logo size="md" tone="clarity" />
            <p className="mt-6 max-w-xs text-clarity/75">A softer, more thoughtful approach to finding home.</p>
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
            <p>{site.basedIn}</p>
            {site.address && (
              <address className="mt-2 not-italic">
                {site.address.street}<br />
                {site.address.city}, {site.address.region} {site.address.postalCode}
              </address>
            )}
            <ul className="mt-4 space-y-1">
              {site.hours.length ? site.hours.map((h) => <li key={h}>{h}</li>) : <li><Placeholder>business hours</Placeholder></li>}
            </ul>
          </div>
          <div className="md:col-span-3">
            <p className={heading}>Talk with us</p>
            <ul className="space-y-2.5">
              <li><PhoneLink className={link} /></li>
              <li><EmailLink className={link} /></li>
            </ul>
            {site.social.length > 0 && (
              <ul className="mt-6 flex gap-2">
                {site.social.map((s) => (
                  <li key={s.label}>
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${s.label} (opens in a new tab)`}
                      className="flex size-9 items-center justify-center rounded-full border border-clarity/25 text-clarity/85 transition-colors hover:border-serenity hover:bg-serenity hover:text-integrity"
                    >
                      <SocialIcon name={s.icon} className="size-4" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
        <div className="flex flex-col gap-2 border-t border-clarity/15 py-6 text-[0.78rem] text-clarity/75 md:flex-row md:justify-between">
          <p>
            © {year} {site.name}. All rights reserved.{" "}
            {site.license ? `${site.license}.` : <Placeholder>brokerage license</Placeholder>}
          </p>
          <p>Equal Housing Opportunity</p>
        </div>
      </div>
    </footer>
  );
}
