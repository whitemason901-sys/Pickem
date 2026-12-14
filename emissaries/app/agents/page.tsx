import type { Metadata } from "next";
import { agents } from "@/content/agents";
import { PageHero } from "@/components/PageHero";
import { Container } from "@/components/Section";
import { Reveal } from "@/components/Reveal";
import { ClosingCta } from "@/components/ClosingCta";
import { Placeholder } from "@/components/Placeholder";

export const metadata: Metadata = {
  title: { absolute: "Meet Our Agents | Emissaries Real Estate" },
  description:
    "Get to know the three-agent team behind Emissaries Real Estate, serving Utah County with a personal approach to buying and selling.",
};

export default function AgentsPage() {
  return (
    <>
      <PageHero
        eyebrow="Our Agents"
        title={<>A small team, <span className="muted">by design.</span></>}
        intro="We’re a close-knit team of three who believe real estate should always feel personal."
      />
      <section className="py-20 md:py-28">
        <Container>
          <ul className="border-y-2 border-integrity">
            {agents.map((a, i) => (
              <Reveal
                as="li"
                key={a.name}
                delay={(i % 3) * 60}
                className="grid gap-4 border-t border-depth/15 py-10 first:border-t-0 md:grid-cols-12 md:items-baseline md:gap-8"
              >
                <div className="md:col-span-4">
                  <h2 className="display text-[2rem]">{a.name}</h2>
                  <p className="eyebrow mt-2 !text-[0.68rem]">{a.title ?? <Placeholder>official title</Placeholder>}</p>
                </div>
                <p className="leading-relaxed text-integrity/75 md:col-span-5">
                  {a.summary ?? <Placeholder>bio to be supplied</Placeholder>}
                </p>
                {(a.phone || a.email) && (
                  <div className="space-y-1 md:col-span-3 md:text-right">
                    {a.phone && <a href={a.phone.href} className="block text-integrity hover:text-depth hover:underline">{a.phone.display}</a>}
                    {a.email && <a href={`mailto:${a.email}`} className="block text-depth hover:underline">{a.email}</a>}
                  </div>
                )}
              </Reveal>
            ))}
          </ul>
        </Container>
      </section>
      <ClosingCta
        title={<>Not sure who <span className="muted">to talk to?</span></>}
        body="You don’t need to have everything figured out. Tell us a little about what you’re thinking, and we’ll help you find a place to start."
        cta="Get in touch"
      />
    </>
  );
}
