import Image from "next/image";
import Link from "next/link";
import { BedDouble, Bath, Ruler } from "lucide-react";
import { formatNumber, formatPrice, type Property } from "@/content/properties";

export function PropertyFacts({ p, className = "" }: { p: Property; className?: string }) {
  return (
    <dl className={`flex flex-wrap items-center gap-x-6 gap-y-2 text-[0.8rem] text-slate ${className}`}>
      <div className="flex items-center gap-2">
        <BedDouble aria-hidden className="size-4 text-mist" strokeWidth={1.5} />
        <dt className="sr-only">Bedrooms</dt>
        <dd>{p.beds} Beds</dd>
      </div>
      <div className="flex items-center gap-2">
        <Bath aria-hidden className="size-4 text-mist" strokeWidth={1.5} />
        <dt className="sr-only">Bathrooms</dt>
        <dd>{p.baths} Baths</dd>
      </div>
      <div className="flex items-center gap-2">
        <Ruler aria-hidden className="size-4 text-mist" strokeWidth={1.5} />
        <dt className="sr-only">Interior area</dt>
        <dd>{formatNumber(p.sqft)} Sq Ft</dd>
      </div>
    </dl>
  );
}

export function StatusTag({ p }: { p: Property }) {
  return (
    <div className="flex flex-wrap gap-2">
      <span className="rounded-full bg-ivory/95 px-3 py-1 text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-navy backdrop-blur">
        {p.status}
      </span>
      {p.sample && (
        <span className="rounded-full bg-navy/70 px-3 py-1 text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-ivory backdrop-blur">
          Sample listing
        </span>
      )}
    </div>
  );
}

/**
 * Listing card. `large` is the editorial lead card used in the home showcase.
 */
export function PropertyCard({ p, large = false, sizes, priority = false }: { p: Property; large?: boolean; sizes?: string; priority?: boolean }) {
  return (
    <article className="group relative">
      <div className={`relative overflow-hidden rounded-2xl bg-powder ${large ? "aspect-[4/3] md:aspect-[16/11]" : "aspect-[4/3]"}`}>
        <Image
          src={p.image}
          alt={`${p.street}, exterior`}
          fill
          placeholder="blur"
          priority={priority}
          sizes={sizes ?? "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"}
          className="object-cover transition-transform duration-[1600ms] ease-[var(--ease-soft)] group-hover:scale-[1.04]"
        />
        <div className="absolute left-4 top-4">
          <StatusTag p={p} />
        </div>
      </div>
      <div className="mt-5 flex items-start justify-between gap-6">
        <div>
          <p className="eyebrow !text-[0.65rem] !tracking-[0.24em] !text-slate">{p.locality}</p>
          <h3 className={`display mt-2 ${large ? "text-[2rem] md:text-[2.4rem]" : "text-[1.7rem]"}`}>
            <Link href={`/properties/${p.slug}`} className="after:absolute after:inset-0 after:content-['']">
              {p.street}
            </Link>
          </h3>
        </div>
        <p className={`shrink-0 pt-1 font-serif text-deep ${large ? "text-[1.6rem]" : "text-xl"}`}>{formatPrice(p.price)}</p>
      </div>
      {large && <p className="mt-3 max-w-lg text-[0.95rem] leading-relaxed text-slate">{p.headline}</p>}
      <div className="mt-4 flex items-center justify-between border-t border-deep/10 pt-4">
        <PropertyFacts p={p} />
        <span aria-hidden className="hidden text-[0.75rem] font-semibold tracking-[0.08em] text-deep transition-transform duration-500 group-hover:translate-x-1 sm:inline">
          Details →
        </span>
      </div>
    </article>
  );
}
