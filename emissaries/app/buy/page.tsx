import type { Metadata } from "next";
import Image from "next/image";
import { Compass, KeyRound, MessagesSquare, ShieldCheck } from "lucide-react";
import { images } from "@/content/images";
import { PageHero } from "@/components/PageHero";
import { Container, SectionHeading } from "@/components/Section";
import { ProcessSteps } from "@/components/ProcessSteps";
import { Reveal } from "@/components/Reveal";
import { InquiryForm } from "@/components/InquiryForm";
import { ButtonLink } from "@/components/Button";
import { Wave } from "@/components/Wave";

export const metadata: Metadata = {
  title: "Buy a Home",
  description:
    "How Emissaries Real Estate helps buyers find the right home: a patient search, honest advice and steady representation from first tour to closing.",
};

const steps = [
  { title: "A first conversation", body: "We start by listening: how you live, what you need, what you’d love, and what you can comfortably spend. No pressure, no obligation." },
  { title: "Getting ready", body: "We connect you with trusted lenders for pre-approval and help you understand the costs and the timeline, so you can move confidently when the right home appears." },
  { title: "The search", body: "We tour with you, in person or virtually, and share what we notice: the light, the layout, the street, the things that will matter in five years." },
  { title: "Making an offer", body: "We study comparable sales, advise you on price and terms, and negotiate with care to protect your interests." },
  { title: "Inspection to keys", body: "We coordinate inspections, appraisal and paperwork, and keep you informed until the day you walk through your own front door." },
];

const support = [
  { icon: Compass, title: "Local insight", body: "Honest perspective on neighborhoods, schools, commutes and value." },
  { icon: MessagesSquare, title: "Clear communication", body: "Regular updates, plain language, and quick answers to every question." },
  { icon: ShieldCheck, title: "Careful advocacy", body: "We represent you, and only you, in every negotiation." },
  { icon: KeyRound, title: "Early access", body: "We hear about homes before they reach the market, and we share them with you first." },
];

export default function BuyPage() {
  return (
    <>
      <PageHero
        image={images.buyShingleHome}
        alt="A shingled coastal home with a deep porch and green lawn"
        eyebrow="Buying with Emissaries"
        title={<>Come home to <em>somewhere new.</em></>}
        intro="Buying a home is one of life’s bigger decisions. We make it feel clear, calm and entirely yours."
        position="center 40%"
      />

      <section className="py-24 md:py-32">
        <Container>
          <ProcessSteps
            heading={
              <SectionHeading
                eyebrow="The process"
                title={<>Five steps, <em>one steady hand.</em></>}
                intro="Every purchase is different, but the path tends to follow the same shape. Here is how we walk it with you."
              />
            }
            steps={steps}
          />
        </Container>
      </section>

      <section className="relative">
        <Wave fill="#dceaf2" />
        <div className="bg-powder pb-24 pt-10 md:pb-32">
          <Container className="grid items-center gap-16 lg:grid-cols-12">
            <Reveal className="lg:col-span-5">
              <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem]">
                <Image src={images.interiorSunlit} alt="A sunlit living room with a blue sofa and herringbone floors" fill placeholder="blur" sizes="(min-width: 1024px) 40vw, 100vw" className="object-cover" />
              </div>
            </Reveal>
            <div className="lg:col-span-6 lg:col-start-7">
              <SectionHeading eyebrow="How we support buyers" title={<>On your side, <em>every step.</em></>} />
              <ul className="mt-12 grid gap-10 sm:grid-cols-2">
                {support.map((s, i) => (
                  <Reveal as="li" key={s.title} delay={i * 90}>
                    <s.icon aria-hidden className="size-6 text-deep" strokeWidth={1.4} />
                    <h3 className="mt-4 font-serif text-2xl text-navy">{s.title}</h3>
                    <p className="mt-2 leading-relaxed text-slate">{s.body}</p>
                  </Reveal>
                ))}
              </ul>
              <Reveal className="mt-12">
                <ButtonLink href="/properties" variant="outline" arrow>Browse Properties</ButtonLink>
              </Reveal>
            </div>
          </Container>
        </div>
        <Wave fill="#f8f7f3" flip className="-mt-px bg-powder" />
      </section>

      <section id="start" className="scroll-mt-24 py-24 md:py-32">
        <Container className="grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeading
              eyebrow="Start your search"
              title={<>Tell us what <em>home means to you.</em></>}
              intro="Share a few details and an agent will reach out to plan your search. There is no cost to talk with us."
            />
          </div>
          <Reveal delay={120} className="rounded-[2rem] bg-shell p-6 shadow-[0_30px_80px_-40px_rgba(34,56,74,0.35)] ring-1 ring-deep/5 sm:p-10 lg:col-span-7 lg:col-start-6">
            <InquiryForm kind="buyer" submitLabel="Start My Search" />
          </Reveal>
        </Container>
      </section>
    </>
  );
}
