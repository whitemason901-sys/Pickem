/**
 * Business details.
 *
 * Only facts the business has confirmed belong here. Anything still unknown is
 * `null` (or an empty list), and the site shows a clearly marked
 * "[Placeholder: …]" in its place rather than a made-up value. Fill these in
 * before launch; every page picks them up automatically.
 */
export const site = {
  name: "Emissaries Real Estate",
  shortName: "Emissaries",
  tagline: "Real estate, thoughtfully represented.",
  description:
    "A Utah County real estate brokerage built around personal relationships, honest guidance, and a more thoughtful way to buy and sell homes.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",

  /** Confirmed. */
  serviceArea: "Utah County, Utah",
  basedIn: "Based in Utah County, Utah.",

  /** PLACEHOLDER: business phone, e.g. { display: "(801) 555-0000", href: "tel:+18015550000" }. */
  phone: null as { display: string; href: string } | null,
  /** PLACEHOLDER: business email address. */
  email: null as string | null,
  /** PLACEHOLDER: office address, if there is one. Leave null if there is no public office. */
  address: null as { street: string; city: string; region: string; postalCode: string } | null,
  /** PLACEHOLDER: business hours, one line each. */
  hours: [] as string[],
  /** PLACEHOLDER: brokerage license line, e.g. "Brokerage license #12345". */
  license: null as string | null,

  /** PLACEHOLDER: social profiles. Supported icons: instagram, facebook, linkedin. */
  social: [] as { label: string; href: string; icon: "instagram" | "facebook" | "linkedin" }[],
};

export const nav = [
  { label: "Home", href: "/" },
  { label: "Buy", href: "/buy" },
  { label: "Sell", href: "/sell" },
  { label: "Our Agents", href: "/agents" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];
