import type { StaticImageData } from "next/image";
import { images } from "./images";

/**
 * SAMPLE LISTINGS. These are not real properties. Each is marked
 * `sample: true`, which shows a "Sample listing" tag on the site.
 * Replace this array with real listings (by hand, or from an MLS/IDX feed
 * mapped to this shape) before launch.
 */
export type Property = {
  slug: string;
  sample?: boolean;
  status: "For Sale" | "Pending" | "Sold" | "Coming Soon";
  street: string;
  locality: string;
  price: number;
  beds: number;
  baths: number;
  sqft: number;
  lotAcres?: number;
  yearBuilt?: number;
  headline: string;
  description: string[];
  features: string[];
  image: StaticImageData;
  gallery: StaticImageData[];
  agentSlug: string;
  featured?: boolean;
};

export const properties: Property[] = [
  {
    slug: "harbor-light-residence",
    sample: true,
    status: "For Sale",
    street: "18 Harbor Light Lane",
    locality: "Seabright",
    price: 2450000,
    beds: 4,
    baths: 3.5,
    sqft: 3820,
    lotAcres: 0.42,
    yearBuilt: 2019,
    headline: "A bright modern home built around the pool and the afternoon sun.",
    description: [
      "Clean lines and wide glass open every main room to the terrace and pool. Inside, pale oak floors and white walls keep the house calm and full of light from morning to evening.",
      "The primary suite sits on its own upper floor with a private balcony. Three further bedrooms and a flexible studio make room for family, guests or work.",
    ],
    features: ["Heated saltwater pool", "Primary suite with balcony", "Chef's kitchen", "Two-car garage", "Solar panels"],
    image: images.homeWhiteVilla,
    gallery: [images.homeWhiteVilla, images.interiorOpenLiving, images.interiorKitchen, images.interiorBedroom],
    agentSlug: "claire-holloway",
    featured: true,
  },
  {
    slug: "the-white-terrace",
    sample: true,
    status: "For Sale",
    street: "402 Terrace Point",
    locality: "Juniper Hill",
    price: 1895000,
    beds: 3,
    baths: 3,
    sqft: 2940,
    lotAcres: 0.3,
    yearBuilt: 2021,
    headline: "Stacked terraces, a long pool and rooms that open to the garden.",
    description: [
      "This home is arranged on three levels, each with its own outdoor room. The main floor flows from living to dining to pool deck through full-height sliding glass.",
      "Upstairs, three bedrooms share views over the garden. A rooftop terrace is ready for slow evenings.",
    ],
    features: ["Rooftop terrace", "Lap pool", "Floor-to-ceiling glass", "Home office"],
    image: images.homeTerracePool,
    gallery: [images.homeTerracePool, images.interiorViewLiving, images.interiorWarmLounge, images.interiorBedroom],
    agentSlug: "julian-reyes",
    featured: true,
  },
  {
    slug: "veranda-house",
    sample: true,
    status: "Coming Soon",
    street: "7 Palm Veranda Road",
    locality: "Old Shore",
    price: 1375000,
    beds: 4,
    baths: 2.5,
    sqft: 3100,
    lotAcres: 0.5,
    yearBuilt: 1998,
    headline: "Wraparound verandas, a family pool and a garden made for long weekends.",
    description: [
      "A gracious two-story home with deep verandas on both levels. The layout is generous and easy, with a family room that opens straight onto the pool.",
      "Mature palms and lawn give the half-acre lot real privacy.",
    ],
    features: ["Wraparound verandas", "Family pool", "Half-acre lot", "Updated kitchen"],
    image: images.homeVeranda,
    gallery: [images.homeVeranda, images.interiorSunlit, images.interiorKitchen, images.interiorStair],
    agentSlug: "naomi-ellis",
    featured: true,
  },
  {
    slug: "garden-pavilion",
    sample: true,
    status: "For Sale",
    street: "55 Linden Grove",
    locality: "Juniper Hill",
    price: 1650000,
    beds: 3,
    baths: 2.5,
    sqft: 2600,
    yearBuilt: 2017,
    headline: "A low, timber-clad pavilion under a great old tree.",
    description: [
      "Warm timber, dark frames and a wall of glass face a quiet lawn. The living spaces read as one long, light-filled room.",
    ],
    features: ["Open-plan living", "Mature garden", "Fireplace", "EV charging"],
    image: images.homeModernGarden,
    gallery: [images.homeModernGarden, images.interiorOpenLiving, images.interiorWarmLounge],
    agentSlug: "marcus-bell",
  },
  {
    slug: "cedar-court",
    sample: true,
    status: "For Sale",
    street: "12 Cedar Court",
    locality: "Seabright",
    price: 1120000,
    beds: 3,
    baths: 2,
    sqft: 2150,
    yearBuilt: 2015,
    headline: "Cedar, glass and a sheltered courtyard on a quiet street.",
    description: [
      "A crisp modern home with a cedar-wrapped entry and a private courtyard. Inside, simple finishes and good proportions make it easy to live in.",
    ],
    features: ["Private courtyard", "Cedar cladding", "Skylights"],
    image: images.homeTimber,
    gallery: [images.homeTimber, images.interiorSunlit, images.interiorBedroom],
    agentSlug: "elise-moreau",
  },
  {
    slug: "palm-modern",
    sample: true,
    status: "Pending",
    street: "301 Coral Walk",
    locality: "Old Shore",
    price: 2980000,
    beds: 5,
    baths: 4.5,
    sqft: 4400,
    lotAcres: 0.6,
    yearBuilt: 2020,
    headline: "Bright white walls, palms and a pool that catches the sky.",
    description: [
      "Built for entertaining, with an outdoor kitchen and a pool deck that runs the length of the house. Five bedrooms give everyone room of their own.",
    ],
    features: ["Outdoor kitchen", "Pool & spa", "Guest suite", "Smart home"],
    image: images.homePalmModern,
    gallery: [images.homePalmModern, images.interiorViewLiving, images.interiorKitchen],
    agentSlug: "david-linden",
  },
];

export const getProperty = (slug: string) => properties.find((p) => p.slug === slug);
export const featuredProperties = () => properties.filter((p) => p.featured);

export const formatPrice = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);
export const formatNumber = (n: number) => new Intl.NumberFormat("en-US").format(n);
