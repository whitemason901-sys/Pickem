import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { Container, SectionHeading } from "@/components/Section";
import { ProcessSteps } from "@/components/ProcessSteps";
import { Reveal } from "@/components/Reveal";
import { InquiryForm } from "@/components/InquiryForm";

export const metadata: Metadata = {
  title: { absolute: "Sell Your Home in Utah County | Emissaries" },
  description:
    "Thinking about selling your Utah County home? Get a thoughtful selling strategy, honest guidance, and personal representation.",
};

const steps = [
  {
    title: "Valuation & strategy",
    body: "We’ll look at your property, talk about your goals, and put together a realistic plan for selling.",
  },
  {
    title: "Preparation",
    body: "We’ll help you decide what needs attention, what doesn’t, and how to get your home ready for buyers.",
  },
  {
    title: "Marketing",
    body: "We’ll put together a thoughtful presentation of your home and get it in front of prospective buyers.",
  },
  {
    title: "Showings & offers",
    body: "We’ll coordinate showings, share feedback, and help you understand your options when offers come in.",
  },
  {
    title: "To the closing table",
    body: "We’ll help keep track of the details, deadlines, and paperwork so you know what to expect through closing.",
  },
];

export default function SellPage() {
  return (
    <>
      <PageHero
        eyebrow="Selling with Emissaries"
        title={<>Your home, <span className="muted">beautifully introduced.</span></>}
        intro="Selling your home is a big decision, and there’s a lot that goes into getting it right. We’ll help you understand your options and make a plan that works for you."
      />
      <section className="py-24 md:py-32">
        <Container>
          <SectionHeading eyebrow="The selling process" title={<>Clear steps. <span className="muted">No surprises.</span></>} className="mb-14" />
          <ProcessSteps steps={steps} />
        </Container>
      </section>
      <section id="valuation" className="scroll-mt-24 pb-24 md:pb-32">
        <Container className="grid gap-14 border-t-2 border-integrity pt-16 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeading
              eyebrow="Home valuation"
              title={<>What is your home <span className="muted">worth today?</span></>}
              intro="Curious what your home might sell for? Tell us a little about the property. We’ll take a look and start a conversation about your options."
            />
          </div>
          <Reveal delay={100} className="bg-serenity p-6 sm:p-10 lg:col-span-7 lg:col-start-6">
            <InquiryForm kind="seller" submitLabel="Request my valuation" />
          </Reveal>
        </Container>
      </section>
    </>
  );
}
