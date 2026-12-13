import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Mail, Phone } from "lucide-react";
import { agents, getAgent } from "@/content/agents";
import { properties } from "@/content/properties";
import { Container } from "@/components/Section";
import { Reveal } from "@/components/Reveal";
import { PropertyCard } from "@/components/PropertyCard";
import { InquiryForm } from "@/components/InquiryForm";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return agents.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const agent = getAgent((await params).slug);
  if (!agent) return {};
  return { title: `${agent.name}, ${agent.title}`, description: agent.summary };
}

export default async function AgentPage({ params }: Params) {
  const agent = getAgent((await params).slug);
  if (!agent) notFound();
  const listings = properties.filter((p) => p.agentSlug === agent.slug);
  const firstName = agent.name.split(" ")[0];

  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-b from-powder to-ivory pb-20 pt-36 md:pb-28 md:pt-44">
        <div aria-hidden className="pointer-events-none absolute -right-40 top-20 size-[520px] rounded-full bg-sky/40 blur-3xl" />
        <Container className="relative">
          <Link href="/agents" className="inline-flex items-center gap-2 text-[0.78rem] font-semibold tracking-[0.08em] text-deep hover:underline">
            <ArrowLeft aria-hidden className="size-4" /> All agents
          </Link>
          <div className="mt-10 grid items-center gap-14 md:grid-cols-12">
            <Reveal className="md:col-span-5 lg:col-span-4">
              <div className="arch relative mx-auto aspect-[4/5] w-full max-w-[380px] overflow-hidden bg-sky/50">
                <Image src={agent.portrait} alt={`Portrait of ${agent.name}`} fill priority placeholder="blur" sizes="(min-width: 768px) 32vw, 90vw" className="object-cover" />
              </div>
            </Reveal>
            <div className="md:col-span-7 lg:col-span-7 lg:col-start-6">
              <p className="eyebrow animate-rise">{agent.title}</p>
              <h1 className="display animate-rise mt-4 text-5xl md:text-[4.6rem]" style={{ ["--rise-delay" as string]: "100ms" }}>
                {agent.name}
              </h1>
              <div className="animate-rise mt-8 space-y-5 text-[1.05rem] leading-[1.85] text-slate" style={{ ["--rise-delay" as string]: "200ms" }}>
                {agent.bio.map((p) => <p key={p}>{p}</p>)}
              </div>
              <div className="animate-rise mt-10 flex flex-wrap gap-4" style={{ ["--rise-delay" as string]: "300ms" }}>
                <a href={agent.phoneHref} className="inline-flex items-center gap-2.5 rounded-full bg-deep px-6 py-3 text-[0.82rem] font-semibold tracking-[0.06em] text-ivory transition-colors hover:bg-navy">
                  <Phone aria-hidden className="size-4" /> {agent.phone}
                </a>
                <a href={`mailto:${agent.email}`} className="inline-flex items-center gap-2.5 rounded-full border border-deep/30 px-6 py-3 text-[0.82rem] font-semibold tracking-[0.06em] text-deep transition-colors hover:border-deep hover:bg-deep hover:text-ivory">
                  <Mail aria-hidden className="size-4" /> Email {firstName}
                </a>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section className="pb-24">
        <Container>
          <dl className="grid gap-10 border-y border-deep/10 py-12 sm:grid-cols-2">
            <div>
              <dt className="eyebrow">Focus</dt>
              <dd className="mt-4 flex flex-wrap gap-2">
                {agent.focus.map((f) => (
                  <span key={f} className="rounded-full bg-powder px-4 py-1.5 text-sm text-navy">{f}</span>
                ))}
              </dd>
            </div>
            <div>
              <dt className="eyebrow">Languages</dt>
              <dd className="mt-4 font-serif text-2xl text-navy">{agent.languages.join(" · ")}</dd>
            </div>
          </dl>
        </Container>
      </section>

      {listings.length > 0 && (
        <section className="pb-24">
          <Container>
            <h2 className="display text-4xl md:text-5xl">Listings with <em>{firstName}</em></h2>
            <ul className="mt-12 grid gap-12 sm:grid-cols-2 lg:grid-cols-3">
              {listings.map((p) => (
                <li key={p.slug}><PropertyCard p={p} /></li>
              ))}
            </ul>
          </Container>
        </section>
      )}

      <section className="pb-28">
        <Container className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="font-script text-4xl text-deep">get in touch</p>
            <h2 className="display mt-2 text-4xl">Send {firstName} a note</h2>
          </div>
          <div className="rounded-[2rem] bg-shell p-6 ring-1 ring-deep/5 sm:p-10 lg:col-span-7 lg:col-start-6">
            <InquiryForm kind="general" context={`Agent: ${agent.name}`} />
          </div>
        </Container>
      </section>
    </>
  );
}
