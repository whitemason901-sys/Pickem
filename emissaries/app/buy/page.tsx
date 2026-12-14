import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { Container, SectionHeading } from "@/components/Section";
import { ProcessSteps } from "@/components/ProcessSteps";
import { Reveal } from "@/components/Reveal";
import { InquiryForm } from "@/components/InquiryForm";

export const metadata: Metadata = {
  title: { absolute: "Buy a Home in Utah County | Emissaries" },
  description:
    "Looking to buy a home in Utah County? Get honest advice, personal attention, and thoughtful guidance from Emissaries Real Estate.",
};

const steps = [
  {
    title: "A first conversation",
    body: "First, we’ll get to know you. We’ll talk about what you’re looking for, what matters most, and how we can help.",
  },
  {
    title: "Getting ready",
    body: "We’ll walk through pre-approval, financing, expected costs, and what to have in place before you start looking.",
  },
  {
    title: "The search",
    body: "We’ll explore homes together, schedule showings, and help you figure out which places are worth a closer look.",
  },
  {
    title: "Making an offer",
    body: "When you find the right fit, we’ll help you understand pricing, put together an offer, and work through negotiations.",
  },
  {
    title: "Inspection to keys",
    body: "We’ll help you navigate inspections, paperwork, deadlines, and all the little details between an accepted offer and closing.",
  },
];

export default function BuyPage() {
  return (
    <>
      <PageHero
        eyebrow="Buying with Emissaries"
        title={<>Come home to <span className="muted">somewhere new.</span></>}
        intro="Buying a home is a big decision. You deserve people who listen, answer your questions, and help you feel confident about the choices ahead."
      />
      <section className="py-24 md:py-32">
        <Container>
          <SectionHeading eyebrow="The process" title={<>Five steps. <span className="muted">One steady hand.</span></>} className="mb-14" />
          <ProcessSteps steps={steps} />
        </Container>
      </section>
      <section id="start" className="scroll-mt-24 pb-24 md:pb-32">
        <Container className="grid gap-14 border-t-2 border-integrity pt-16 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeading
              eyebrow="Start your search"
              title={<>Tell us what home <span className="muted">means to you.</span></>}
              intro="Everyone has a different idea of what home looks like. Tell us a little about yours, and we’ll take it from there."
            />
          </div>
          <Reveal delay={100} className="bg-serenity p-6 sm:p-10 lg:col-span-7 lg:col-start-6">
            <InquiryForm kind="buyer" submitLabel="Start my search" />
          </Reveal>
        </Container>
      </section>
    </>
  );
}
