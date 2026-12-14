import type { ReactNode } from "react";
import { ButtonLink } from "./Button";
import { Reveal } from "./Reveal";
import { Container } from "./Section";

/** The quiet invitation that ends most pages, bracketed by two straight rules. */
export function ClosingCta({
  title = (
    <>
      Your next chapter <span className="muted">starts somewhere.</span>
    </>
  ),
  body = "Whether you’re ready to make a move or just starting to think about it, we’d love to hear what you have in mind.",
  cta = "Let’s Find It Together",
  href = "/contact",
}: {
  title?: ReactNode;
  body?: string;
  cta?: string;
  href?: string;
}) {
  return (
    <section className="py-24 md:py-32">
      <Container>
        <Reveal className="border-y-2 border-integrity py-20 text-center md:py-28">
          <h2 className="display mx-auto max-w-3xl text-[2.6rem] sm:text-5xl md:text-[4rem]">{title}</h2>
          <p className="lede mx-auto mt-6 max-w-xl">{body}</p>
          <div className="mt-10">
            <ButtonLink href={href}>{cta}</ButtonLink>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
