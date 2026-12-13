import type { Metadata } from "next";
import { agents } from "@/content/agents";
import { images } from "@/content/images";
import { PageHero } from "@/components/PageHero";
import { Container, SectionHeading } from "@/components/Section";
import { AgentCard } from "@/components/AgentCard";
import { Reveal } from "@/components/Reveal";
import { ClosingCta } from "@/components/ClosingCta";

export const metadata: Metadata = {
  title: "Our Agents",
  description: "Meet the agents of Emissaries Real Estate: a small, experienced team who represent buyers and sellers with care.",
};

export default function AgentsPage() {
  return (
    <>
      <PageHero
        image={images.interiorOpenLiving}
        alt="An open, airy living space with white furniture and timber accents"
        eyebrow="Our Agents"
        title={<>A small team, <em>by design.</em></>}
        intro="Experienced, local and genuinely invested in the people we represent."
      />
      <section className="py-24 md:py-32">
        <Container>
          <SectionHeading
            align="center"
            eyebrow="The team"
            title={<>Find the right <em>person to guide you.</em></>}
            intro="Every agent brings a different strength. All of them share the same approach: listen closely, advise honestly, represent with care."
          />
          <ul className="mt-20 grid gap-x-10 gap-y-20 sm:grid-cols-2 lg:grid-cols-3">
            {agents.map((a, i) => (
              <Reveal as="li" key={a.slug} delay={(i % 3) * 120} className={i % 3 === 1 ? "lg:mt-16" : ""}>
                <AgentCard agent={a} />
              </Reveal>
            ))}
          </ul>
        </Container>
      </section>
      <ClosingCta
        title={<>Not sure who to <em className="text-deep">talk to?</em></>}
        body="Tell us what you’re looking for and we’ll introduce you to the agent who fits best."
        cta="Get in Touch"
      />
    </>
  );
}
