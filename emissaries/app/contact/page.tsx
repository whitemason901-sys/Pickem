import type { Metadata } from "next";
import { site } from "@/content/site";
import { PageHero } from "@/components/PageHero";
import { Container } from "@/components/Section";
import { Reveal } from "@/components/Reveal";
import { InquiryForm } from "@/components/InquiryForm";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with Emissaries Real Estate. Call, email, visit our office or send us a note, and we’ll be in touch within one business day.",
};

export default function ContactPage() {
  const details: { label: string; value: string; href?: string }[] = [
    { label: "Call", value: site.phone, href: site.phoneHref },
    { label: "Email", value: site.email, href: `mailto:${site.email}` },
    { label: "Visit", value: `${site.address.street}, ${site.address.city}, ${site.address.region} ${site.address.postalCode}` },
    { label: "Hours", value: site.hours.join(". ") },
  ];

  return (
    <>
      <PageHero
        eyebrow="Contact"
        title={<>Let’s talk about <span className="muted">where you’re headed.</span></>}
        intro="Whether you’re ready to move or simply wondering what’s possible, we’d love to hear from you."
      />
      <section className="py-24 md:py-32">
        <Container className="grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="display text-[2.2rem]">Reach us directly</h2>
            <dl className="mt-8 border-t-2 border-integrity">
              {details.map((d, i) => (
                <Reveal key={d.label} delay={i * 60} className="border-b border-depth/15 py-5">
                  <dt className="eyebrow !text-[0.68rem]">{d.label}</dt>
                  <dd className="mt-1.5">
                    {d.href ? (
                      <a href={d.href} className="text-integrity underline-offset-4 hover:text-depth hover:underline">{d.value}</a>
                    ) : (
                      <span className="text-integrity">{d.value}</span>
                    )}
                  </dd>
                </Reveal>
              ))}
              <div className="py-5">
                <dt className="eyebrow !text-[0.68rem]">Follow</dt>
                <dd className="mt-1.5 flex gap-5">
                  {site.social.map((s) => (
                    <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" className="text-depth hover:underline">
                      {s.label}<span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  ))}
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
