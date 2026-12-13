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
        title={<>Your home, <em className="text-deep">beautifully introduced.</em></>}
        intro="We prepare, present and represent your home with the care you have put into living there."
      />
      <section className="py-24 md:py-32">
        <Container>
          <ProcessSteps
            heading={<SectionHeading eyebrow="The selling process" title={<>Clear steps, <em>no surprises.</em></>} />}
            steps={steps}
          />
        </Container>
      </section>
      <section id="valuation" className="scroll-mt-24 pb-24 md:pb-32">
        <Container className="grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeading
              eyebrow="Home valuation"
              title={<>What is your home <em>worth today?</em></>}
              intro="Request a complimentary, no-obligation valuation. An agent will review recent sales and reach out to arrange a visit."
            />
          </div>
          <Reveal delay={120} className="rounded-[2rem] bg-powder p-6 sm:p-10 lg:col-span-7 lg:col-start-6">
            <InquiryForm kind="seller" submitLabel="Request My Valuation" />
          </Reveal>
        </Container>
      </section>
    </>
  );
}
