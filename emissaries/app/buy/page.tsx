import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { Container, SectionHeading } from "@/components/Section";
import { ProcessSteps } from "@/components/ProcessSteps";
import { Reveal } from "@/components/Reveal";
import { InquiryForm } from "@/components/InquiryForm";

export const metadata: Metadata = {
  title: "Buy a Home",
  description: "How Emissaries Real Estate helps buyers find the right home: a patient search, honest advice and steady representation.",
};

const steps = [
  { title: "A first conversation", body: "We start by listening: how you live, what you need, what you’d love, and what you can comfortably spend." },
  { title: "Getting ready", body: "We connect you with trusted lenders for pre-approval and walk you through costs and timing." },
  { title: "The search", body: "We tour with you and share what we notice: the light, the layout, the street, the things that matter in five years." },
  { title: "Making an offer", body: "We study comparable sales, advise on price and terms, and negotiate with care." },
  { title: "Inspection to keys", body: "We coordinate inspections, appraisal and paperwork until you walk through your own front door." },
];

export default function BuyPage() {
  return (
    <>
      <PageHero
        eyebrow="Buying with Emissaries"
        title={<>Come home to <span className="muted">somewhere new.</span></>}
        intro="Buying a home is one of life’s bigger decisions. We make it feel clear, calm and entirely yours."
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
              intro="Share a few details and an agent will reach out to plan your search. There is no cost to talk with us."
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
