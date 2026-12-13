/**
 * Business details. Everything here is a PLACEHOLDER: replace before launch.
 * The 555-01xx phone range and the .example domain are reserved for fiction,
 * so nothing here can reach a real person by accident.
 */
export const site = {
  name: "Emissaries Real Estate",
  shortName: "Emissaries",
  tagline: "Real estate, thoughtfully represented.",
  description:
    "Emissaries Real Estate is a boutique brokerage offering calm, personal representation for buyers and sellers. A softer, more thoughtful approach to finding home.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",

  phone: "(555) 010-0140",
  phoneHref: "tel:+15550100140",
  email: "hello@emissaries.example",
  address: {
    street: "123 Harbor Street, Suite 200",
    city: "Your City",
    region: "ST",
    postalCode: "00000",
  },
  hours: ["Monday to Friday, 9am to 6pm", "Weekends by appointment"],
  license: "Brokerage license #000000",

  social: [
    { label: "Instagram", href: "https://instagram.com/", icon: "instagram" },
    { label: "Facebook", href: "https://facebook.com/", icon: "facebook" },
    { label: "LinkedIn", href: "https://linkedin.com/", icon: "linkedin" },
  ] as const,
};

export const nav = [
  { label: "Home", href: "/" },
  { label: "Buy", href: "/buy" },
  { label: "Sell", href: "/sell" },
  { label: "Our Agents", href: "/agents" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];
