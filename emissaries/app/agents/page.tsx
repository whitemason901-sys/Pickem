import type { Metadata } from "next";
import { agents } from "@/content/agents";
import { PageHero } from "@/components/PageHero";
import { Container } from "@/components/Section";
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
        eyebrow="Our Agents"
        title={<>A small team, <span className="muted">by design.</span></>}
        intro="Experienced, local and genuinely invested in the people we represent."
      />
      <section className="py-20 md:py-28">
        <Container>
          <ul className="border-y-2 border-integrity">
            {agents.map((a, i) => (
              <Reveal
                as="li"
                key={a.email}
                delay={(i % 3) * 60}
                className="grid gap-4 border-t border-depth/15 py-10 first:border-t-0 md:grid-cols-12 md:items-baseline md:gap-8"
              >
                <div className="md:col-span-4">
                  <h2 className="display text-[2rem]">{a.name}</h2>
                  <p className="eyebrow mt-2 !text-[0.68rem]">{a.title}</p>
                </div>
                <p className="leading-relaxed text-integrity/75 md:col-span-5">{a.summary}</p>
                <div className="space-y-1 md:col-span-3 md:text-right">
                  <a href={a.phoneHref} className="block text-integrity hover:text-depth hover:underline">{a.phone}</a>
                  <a href={`mailto:${a.email}`} className="block text-depth hover:underline">{a.email}</a>
                </div>
              </Reveal>
            ))}
          </ul>
        </Container>
      </section>
      <ClosingCta
        title={<>Not sure who <span className="muted">to talk to?</span></>}
        body="Tell us what you’re looking for and we’ll introduce you to the agent who fits best."
        cta="Get in touch"
      />
    </>
  );
}
