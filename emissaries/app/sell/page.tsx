import type { Metadata } from "next";
import Image from "next/image";
import { images } from "@/content/images";
import { PageHero } from "@/components/PageHero";
import { Container, SectionHeading } from "@/components/Section";
import { ProcessSteps } from "@/components/ProcessSteps";
import { Reveal } from "@/components/Reveal";
import { InquiryForm } from "@/components/InquiryForm";
import { Wave } from "@/components/Wave";

export const metadata: Metadata = {
  title: "Sell Your Home",
  description:
    "Sell with Emissaries Real Estate: careful pricing, thoughtful preparation and editorial marketing. Request a complimentary home valuation.",
};

const steps = [
  { title: "Valuation & strategy", body: "We walk through your home, study the market, and give you an honest price range with the reasoning behind it." },
  { title: "Preparation", body: "A room-by-room plan: repairs worth making, ones to skip, staging and styling. We coordinate trusted local trades if you want them." },
  { title: "The introduction", body: "Professional photography, film and floor plans, a considered launch, and outreach to the agents and buyers most likely to love your home." },
  { title: "Showings & offers", body: "We host every showing, share feedback with you, and help you weigh offers on more than price alone." },
  { title: "To the closing table", body: "We manage inspections, appraisal and every deadline, so the last weeks feel as calm as the first." },
];

const marketing = [
  { title: "Editorial photography", body: "Natural light, honest composition, and images that make people want to visit." },
  { title: "A story, not a spec sheet", body: "Thoughtful listing copy about how the home feels to live in." },
  { title: "Targeted reach", body: "Considered digital campaigns, our client network and agent-to-agent introductions." },
  { title: "Private previews", body: "For sellers who value discretion, quiet showings before a public launch." },
];

export default function SellPage() {
  return (
    <>
      <PageHero
        image={images.interiorViewLiving}
        alt="A bright open living room with a view through tall windows"
        eyebrow="Selling with Emissaries"
        title={<>Your home, <em>beautifully introduced.</em></>}
        intro="We prepare, present and represent your home with the care you have put into living there."
      />

      <section className="py-24 md:py-32">
        <Container>
          <ProcessSteps
            heading={
              <SectionHeading
                eyebrow="The selling process"
                title={<>Clear steps, <em>no surprises.</em></>}
                intro="You will always know where things stand, what comes next, and why we recommend it."
              />
            }
            steps={steps}
          />
        </Container>
      </section>

      {/* Marketing approach */}
      <section className="relative overflow-hidden bg-sand/60 py-24 md:py-32">
        <Container className="grid items-center gap-16 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <SectionHeading
              eyebrow="Our marketing approach"
              title={<>Presented like <em>it deserves to be.</em></>}
              intro="Good marketing doesn’t shout. It shows a home clearly and beautifully to the people most likely to love it."
            />
            <dl className="mt-12 grid gap-x-10 gap-y-9 sm:grid-cols-2">
              {marketing.map((m, i) => (
                <Reveal key={m.title} delay={i * 90} className="border-t border-deep/15 pt-5">
                  <dt className="font-serif text-2xl text-navy">{m.title}</dt>
                  <dd className="mt-2 leading-relaxed text-slate">{m.body}</dd>
                </Reveal>
              ))}
            </dl>
          </div>
          <div className="relative lg:col-span-5 lg:col-start-8">
            <Reveal className="arch relative aspect-[3/4] overflow-hidden bg-powder">
              <Image src={images.sellCoastalLiving} alt="A styled living room in white and soft blue" fill placeholder="blur" sizes="(min-width: 1024px) 38vw, 100vw" className="object-cover" />
            </Reveal>
            <Reveal delay={200} className="absolute -bottom-8 -left-6 hidden max-w-[15rem] rounded-2xl bg-ivory p-6 shadow-[0_30px_60px_-30px_rgba(34,56,74,0.45)] sm:block">
              <p className="font-script text-3xl text-deep">prepared with care</p>
              <p className="mt-2 text-sm leading-relaxed text-slate">Every listing gets a preparation plan before it gets a price tag.</p>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* Preparation */}
      <section className="py-24 md:py-32">
        <Container className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <SectionHeading eyebrow="Preparing your home" title={<>Small changes, <em>real difference.</em></>} />
          </div>
          <Reveal delay={100} className="md:col-span-6 md:col-start-7">
            <p className="lede">
              Most homes don’t need a renovation to sell well. They need light, space and a little attention. We’ll help you
              decide what is worth doing, from fresh paint and repairs to decluttering and staging, and what is better left
              for the next owner.
            </p>
            <ul className="mt-8 grid gap-3 text-charcoal sm:grid-cols-2">
              {["Pre-listing walkthrough", "Repair & refresh plan", "Staging and styling", "Trusted local trades", "Photography day prep", "Showing-ready checklist"].map((t) => (
                <li key={t} className="flex items-center gap-3">
                  <span aria-hidden className="size-1.5 rounded-full bg-mist" />
                  {t}
                </li>
              ))}
            </ul>
          </Reveal>
        </Container>
      </section>

      {/* Valuation */}
      <section id="valuation" className="relative scroll-mt-24">
        <Wave fill="#dceaf2" />
        <div className="bg-powder pb-24 pt-10 md:pb-32">
          <Container className="grid gap-16 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <SectionHeading
                eyebrow="Home valuation"
                title={<>What is your home <em>worth today?</em></>}
                intro="Request a complimentary, no-obligation valuation. An agent will review recent sales and reach out to arrange a visit."
              />
            </div>
            <Reveal delay={120} className="rounded-[2rem] bg-shell p-6 shadow-[0_30px_80px_-40px_rgba(34,56,74,0.35)] sm:p-10 lg:col-span-7 lg:col-start-6">
              <InquiryForm kind="seller" submitLabel="Request My Valuation" />
            </Reveal>
          </Container>
        </div>
        <Wave fill="#f8f7f3" flip className="-mt-px bg-powder" />
      </section>
    </>
  );
}
