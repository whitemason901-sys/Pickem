import type { ReactNode } from "react";
import { ButtonLink } from "./Button";
import { Reveal } from "./Reveal";
import { Container } from "./Section";

/** The quiet invitation that ends most pages. */
export function ClosingCta({
  title = (
    <>
      Your next chapter <em className="text-deep">starts somewhere.</em>
    </>
  ),
  body = "Tell us a little about where you are and where you hope to be. We will take it from there, at your pace.",
  cta = "Let’s Find It Together",
  href = "/contact",
}: {
  title?: ReactNode;
  body?: string;
  cta?: string;
  href?: string;
}) {
  return (
    <section className="pb-20 pt-24 md:pb-28 md:pt-32">
      <Container>
        <Reveal className="relative overflow-hidden rounded-[2rem] bg-sand/70 px-8 py-20 text-center sm:px-14 md:rounded-[2.75rem] md:py-28">
          <div aria-hidden className="pointer-events-none absolute -left-24 -top-24 size-80 rounded-full bg-powder/80 blur-3xl" />
          <div aria-hidden className="pointer-events-none absolute -bottom-28 -right-20 size-80 rounded-full bg-sky/50 blur-3xl" />
          <div className="relative mx-auto max-w-2xl">
            <p className="font-script text-4xl text-deep md:text-5xl">wherever it leads</p>
            <h2 className="display mt-4 text-[2.6rem] sm:text-5xl md:text-[3.8rem]">{title}</h2>
            <p className="lede mx-auto mt-6 max-w-md">{body}</p>
            <div className="mt-10">
              <ButtonLink href={href} arrow>{cta}</ButtonLink>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
