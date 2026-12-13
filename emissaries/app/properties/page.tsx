import type { Metadata } from "next";
import { images } from "@/content/images";
import { properties } from "@/content/properties";
import { PageHero } from "@/components/PageHero";
import { Container } from "@/components/Section";
import { Reveal } from "@/components/Reveal";
import { PropertyCard } from "@/components/PropertyCard";
import { ClosingCta } from "@/components/ClosingCta";

export const metadata: Metadata = {
  title: "Properties",
  description: "Explore homes represented by Emissaries Real Estate.",
};

export default function PropertiesPage() {
  const hasSamples = properties.some((p) => p.sample);
  return (
    <>
      <PageHero
        image={images.homeVeranda}
        alt="A white home with wraparound verandas, palms and a pool"
        eyebrow="Properties"
        title={<>Places worth <em>calling home.</em></>}
        intro="A considered selection of homes we represent. Ask us about properties not yet on the market."
        position="center 60%"
      />
      <section className="py-24 md:py-32">
        <Container>
          {hasSamples && (
            <p className="mb-14 max-w-2xl rounded-2xl bg-powder/70 px-6 py-4 text-[0.92rem] leading-relaxed text-navy">
              The homes shown here are <strong className="font-semibold">sample listings</strong> that illustrate how
              properties will appear. Current listings are coming soon. Please contact us for homes available today.
            </p>
          )}
          <ul className="grid gap-x-10 gap-y-20 sm:grid-cols-2 lg:grid-cols-3">
            {properties.map((p, i) => (
              <Reveal as="li" key={p.slug} delay={(i % 3) * 110}>
                <PropertyCard p={p} priority={i < 3} />
              </Reveal>
            ))}
          </ul>
        </Container>
      </section>
      <ClosingCta
        title={<>Looking for something <em className="text-deep">not listed here?</em></>}
        body="Many of the homes we help clients find are never publicly listed. Tell us what you’re hoping for."
        cta="Tell Us What You Need"
      />
    </>
  );
}
