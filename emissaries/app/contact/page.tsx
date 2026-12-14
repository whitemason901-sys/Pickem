import type { Metadata } from "next";
import type { ReactNode } from "react";
import { site } from "@/content/site";
import { PageHero } from "@/components/PageHero";
import { Container } from "@/components/Section";
import { Reveal } from "@/components/Reveal";
import { InquiryForm } from "@/components/InquiryForm";
import { EmailLink, PhoneLink, Placeholder } from "@/components/Placeholder";

export const metadata: Metadata = {
  title: { absolute: "Contact Emissaries Real Estate | Utah County" },
  description:
    "Have a question about buying or selling in Utah County? Get in touch with Emissaries Real Estate. We’d love to hear from you.",
};

export default function ContactPage() {
  const link = "text-integrity underline-offset-4 hover:text-depth hover:underline";
  const details: { label: string; value: ReactNode }[] = [
    { label: "Call", value: <PhoneLink className={link} /> },
    { label: "Email", value: <EmailLink className={link} /> },
    {
      label: "Visit",
      value: (
        <>
          <span className="block">{site.basedIn}</span>
          <span className="mt-1 block">
            {site.address ? (
              `${site.address.street}, ${site.address.city}, ${site.address.region} ${site.address.postalCode}`
            ) : (
              <Placeholder>office address, if applicable</Placeholder>
            )}
          </span>
        </>
      ),
    },
    { label: "Hours", value: site.hours.length ? site.hours.join(". ") : <Placeholder>business hours</Placeholder> },
  ];

  return (
    <>
      <PageHero
        eyebrow="Contact"
        title={<>Let’s talk about <span className="muted">where you’re headed.</span></>}
        intro="Whether you have a specific plan or are just starting to think about a move, we’d love to hear from you. No pressure, just a conversation."
      />
      <section className="py-24 md:py-32">
        <Container className="grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="display text-[2.2rem]">Reach us directly</h2>
            <dl className="mt-8 border-t-2 border-integrity">
              {details.map((d, i) => (
                <Reveal key={d.label} delay={i * 60} className="border-b border-depth/15 py-5">
                  <dt className="eyebrow !text-[0.68rem]">{d.label}</dt>
                  <dd className="mt-1.5 text-integrity">{d.value}</dd>
                </Reveal>
              ))}
              <div className="py-5">
                <dt className="eyebrow !text-[0.68rem]">Follow</dt>
                <dd className="mt-1.5 flex gap-5 text-integrity">
                  {site.social.length ? (
                    site.social.map((s) => (
                      <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" className="text-depth hover:underline">
                        {s.label}<span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    ))
                  ) : (
                    <Placeholder>social media profiles</Placeholder>
                  )}
                </dd>
              </div>
            </dl>
          </div>
          <Reveal delay={100} className="bg-serenity p-6 sm:p-10 lg:col-span-7 lg:col-start-6">
            <h2 className="display text-[2.2rem]">Send us a note</h2>
            <p className="mt-2 text-integrity/75">We reply within one business day.</p>
            <div className="mt-8">
              <InquiryForm kind="general" />
            </div>
          </Reveal>
        </Container>
      </section>
    </>
  );
}
