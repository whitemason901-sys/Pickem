import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { images } from "@/content/images";
import { site } from "@/content/site";
import { PageHero } from "@/components/PageHero";
import { Container } from "@/components/Section";
import { Reveal } from "@/components/Reveal";
import { InquiryForm } from "@/components/InquiryForm";
import { SocialIcon } from "@/components/SocialIcon";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with Emissaries Real Estate. Call, email, visit our office or send us a note, and we’ll be in touch within one business day.",
};

export default function ContactPage() {
  const details = [
    { icon: Phone, label: "Call", value: site.phone, href: site.phoneHref },
    { icon: Mail, label: "Email", value: site.email, href: `mailto:${site.email}` },
    {
      icon: MapPin,
      label: "Visit",
      value: `${site.address.street}, ${site.address.city}, ${site.address.region} ${site.address.postalCode}`,
    },
    { icon: Clock, label: "Hours", value: site.hours.join(". ") },
  ];

  return (
    <>
      <PageHero
        image={images.interiorKitchen}
        alt="A bright white kitchen with an island and soft pendant lights"
        eyebrow="Contact"
        title={<>Let’s talk about <em>where you’re headed.</em></>}
        intro="Whether you’re ready to move or simply wondering what’s possible, we’d love to hear from you. Come as you are."
      />

      <section className="py-24 md:py-32">
        <Container className="grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Reveal>
              <p className="eyebrow">Reach us directly</p>
              <p className="display mt-5 text-4xl">
                We answer every message <em className="text-deep">personally.</em>
              </p>
            </Reveal>
            <ul className="mt-12 space-y-8">
              {details.map((d, i) => (
                <Reveal as="li" key={d.label} delay={i * 80} className="flex gap-5">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-powder text-deep">
                    <d.icon aria-hidden className="size-[18px]" strokeWidth={1.5} />
                  </span>
                  <div>
                    <p className="text-[0.68rem] font-semibold uppercase tracking-[0.24em] text-slate">{d.label}</p>
                    {d.href ? (
                      <a href={d.href} className="mt-1 block text-[1.02rem] text-charcoal underline-offset-4 hover:text-deep hover:underline">
                        {d.value}
                      </a>
                    ) : (
                      <p className="mt-1 text-[1.02rem] leading-relaxed text-charcoal">{d.value}</p>
                    )}
                  </div>
                </Reveal>
              ))}
            </ul>
            <Reveal className="mt-12">
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.24em] text-slate">Follow along</p>
              <ul className="mt-4 flex gap-3">
                {site.social.map((s) => (
                  <li key={s.label}>
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${s.label} (opens in a new tab)`}
                      className="flex size-11 items-center justify-center rounded-full border border-deep/20 text-deep transition-colors hover:border-deep hover:bg-deep hover:text-ivory"
                    >
                      <SocialIcon name={s.icon} />
                    </a>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>

          <Reveal delay={120} className="lg:col-span-7 lg:col-start-6">
            <div className="rounded-[2rem] bg-shell p-6 shadow-[0_30px_80px_-40px_rgba(34,56,74,0.35)] ring-1 ring-deep/5 sm:p-10">
              <p className="font-script text-4xl text-deep">say hello</p>
              <h2 className="display mt-2 text-[2.2rem]">Send us a note</h2>
              <p className="mt-3 text-slate">We reply within one business day.</p>
              <div className="mt-8">
                <InquiryForm kind="general" />
              </div>
            </div>
          </Reveal>
        </Container>
      </section>
    </>
  );
}
