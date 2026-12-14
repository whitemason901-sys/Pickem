import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { Container, SectionHeading } from "@/components/Section";
import { ProcessSteps } from "@/components/ProcessSteps";
import { Reveal } from "@/components/Reveal";
import { InquiryForm } from "@/components/InquiryForm";

export const metadata: Metadata = {
  title: "Sell Your Home",
  description: "Sell with Emissaries Real Estate: careful pricing, thoughtful preparation and considered marketing. Request a home valuation.",
};

const steps = [
  { title: "Valuation & strategy", body: "We walk through your home, study the market, and give you an honest price range with the reasoning behind it." },
  { title: "Preparation", body: "A room-by-room plan: repairs worth making, ones to skip, and staging. We can coordinate trusted local trades." },
  { title: "Marketing", body: "Professional photography, a story about how the home feels to live in, and outreach to the buyers most likely to love it." },
  { title: "Showings & offers", body: "We host every showing, share feedback with you, and help you weigh offers on more than price alone." },
  { title: "To the closing table", body: "We manage inspections, appraisal and every deadline, so the last weeks feel as calm as the first." },
];

export default function SellPage() {
  return (
    <>
      <PageHero
        eyebrow="Selling with Emissaries"
        title={<>Your home, <span className="muted">beautifully introduced.</span></>}
        intro="We prepare, present and represent your home with the care you have put into living there."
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
              intro="Request a complimentary, no-obligation valuation. An agent will review recent sales and reach out to arrange a visit."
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
