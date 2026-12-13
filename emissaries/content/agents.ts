import type { StaticImageData } from "next/image";
import p1 from "@/public/images/agents/portrait-1.jpg";
import p2 from "@/public/images/agents/portrait-2.jpg";
import p3 from "@/public/images/agents/portrait-3.jpg";
import p4 from "@/public/images/agents/portrait-4.jpg";
import p5 from "@/public/images/agents/portrait-5.jpg";
import p6 from "@/public/images/agents/portrait-6.jpg";

/**
 * PLACEHOLDER AGENTS. These people are fictional and the portraits are stock
 * photography. Replace every entry with real agents before launch.
 *
 * To add an agent: add a portrait to /public/images/agents, import it above,
 * and append an object below. The directory, the profile page
 * (/agents/[slug]) and the sitemap pick it up automatically. Set `featured`
 * to show the agent on the home page (the first three featured are shown).
 */
export type Agent = {
  slug: string;
  name: string;
  title: string;
  portrait: StaticImageData;
  /** One or two sentences for cards. */
  summary: string;
  /** Paragraphs for the profile page. */
  bio: string[];
  focus: string[];
  languages: string[];
  phone: string;
  phoneHref: string;
  email: string;
  featured?: boolean;
};

export const agents: Agent[] = [
  {
    slug: "claire-holloway",
    name: "Claire Holloway",
    title: "Founder & Principal Broker",
    portrait: p1,
    summary:
      "Claire started Emissaries on a simple idea: people deserve an advisor who listens before they speak.",
    bio: [
      "Claire founded Emissaries after more than a decade of representing buyers and sellers across the region. She built the brokerage around the parts of the work she cared about most: honest advice, steady communication and the patience to get it right.",
      "Clients describe her as calm in the moments that matter. She is happiest helping families through a first purchase or a long-awaited move.",
    ],
    focus: ["Residential sales", "First-time buyers", "Family relocations"],
    languages: ["English", "French"],
    phone: "(555) 010-0141",
    phoneHref: "tel:+15550100141",
    email: "claire@emissaries.example",
    featured: true,
  },
  {
    slug: "julian-reyes",
    name: "Julian Reyes",
    title: "Associate Broker",
    portrait: p2,
    summary:
      "Julian pairs a sharp read of the market with an easygoing manner that puts clients at ease.",
    bio: [
      "Julian brings a background in architecture to every showing. He notices the light, the bones of a house and what a renovation would really take, and he will tell you plainly.",
      "He works with buyers and sellers alike, and is known for negotiating with care rather than pressure.",
    ],
    focus: ["Architectural homes", "Negotiation", "Renovation potential"],
    languages: ["English", "Spanish"],
    phone: "(555) 010-0142",
    phoneHref: "tel:+15550100142",
    email: "julian@emissaries.example",
    featured: true,
  },
  {
    slug: "naomi-ellis",
    name: "Naomi Ellis",
    title: "Buyer Specialist",
    portrait: p3,
    summary:
      "Naomi helps buyers turn a long wish list into the one home that actually fits their life.",
    bio: [
      "Naomi spends her time on the buyer side, where she is a patient guide through tours, offers and inspections. She keeps every client informed without overwhelming them.",
      "Before real estate she worked in hospitality, and it shows in how she looks after people.",
    ],
    focus: ["Buyer representation", "Neighborhood search", "Condos & townhomes"],
    languages: ["English"],
    phone: "(555) 010-0143",
    phoneHref: "tel:+15550100143",
    email: "naomi@emissaries.example",
    featured: true,
  },
  {
    slug: "marcus-bell",
    name: "Marcus Bell",
    title: "Listing Specialist",
    portrait: p4,
    summary:
      "Marcus prepares and presents homes so that buyers see them at their best.",
    bio: [
      "Marcus leads our listing preparation: pricing studies, staging plans, photography and launch. He believes a home should be introduced, not just advertised.",
      "Sellers appreciate his clear timelines and his weekly updates.",
    ],
    focus: ["Seller representation", "Pricing strategy", "Home preparation"],
    languages: ["English"],
    phone: "(555) 010-0144",
    phoneHref: "tel:+15550100144",
    email: "marcus@emissaries.example",
  },
  {
    slug: "elise-moreau",
    name: "Elise Moreau",
    title: "Relocation Advisor",
    portrait: p5,
    summary:
      "Elise helps people arriving from elsewhere find their footing, and their neighborhood.",
    bio: [
      "Elise has moved cities four times herself, so she knows how much more there is to a move than the house. She helps clients understand schools, commutes and the feel of each neighborhood before they commit.",
      "She works closely with clients who are buying from a distance, with virtual tours and detailed notes.",
    ],
    focus: ["Relocation", "Remote buyers", "New construction"],
    languages: ["English", "French", "Italian"],
    phone: "(555) 010-0145",
    phoneHref: "tel:+15550100145",
    email: "elise@emissaries.example",
  },
  {
    slug: "david-linden",
    name: "David Linden",
    title: "Senior Advisor",
    portrait: p6,
    summary:
      "David has guided clients through every kind of market, and keeps his head in all of them.",
    bio: [
      "David has spent more than twenty years in residential real estate. He advises clients on downsizing, estate sales and long-term moves, where judgment matters more than speed.",
      "He is the person our own agents call when a deal gets complicated.",
    ],
    focus: ["Downsizing", "Estate sales", "Investment property"],
    languages: ["English", "German"],
    phone: "(555) 010-0146",
    phoneHref: "tel:+15550100146",
    email: "david@emissaries.example",
  },
];

export const getAgent = (slug: string) => agents.find((a) => a.slug === slug);
export const featuredAgents = () => agents.filter((a) => a.featured).slice(0, 3);
