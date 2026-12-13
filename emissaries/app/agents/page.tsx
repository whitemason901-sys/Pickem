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
        title={<>A small team, <em className="text-deep">by design.</em></>}
        intro="Experienced, local and genuinely invested in the people we represent."
      />
      <section className="py-20 md:py-28">
        <Container>
          <ul className="divide-y divide-deep/10 border-y border-deep/10">
            {agents.map((a, i) => (
              <Reveal as="li" key={a.email} delay={(i % 3) * 80} className="grid gap-4 py-10 md:grid-cols-12 md:items-baseline md:gap-8">
                <div className="md:col-span-4">
                  <h2 className="display text-[2.1rem]">{a.name}</h2>
                  <p className="eyebrow mt-2 !text-[0.64rem]">{a.title}</p>
                </div>
                <p className="leading-relaxed text-slate md:col-span-5">{a.summary}</p>
                <div className="space-y-1 text-[0.95rem] md:col-span-3 md:text-right">
                  <a href={a.phoneHref} className="block text-charcoal hover:text-deep hover:underline">{a.phone}</a>
                  <a href={`mailto:${a.email}`} className="block text-deep hover:underline">{a.email}</a>
                </div>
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
