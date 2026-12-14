import { ButtonLink } from "@/components/Button";
import { Container } from "@/components/Section";

export default function NotFound() {
  return (
    <section className="on-serenity border-b border-integrity/10 bg-serenity">
      <Container className="pb-28 pt-44 text-center">
        <p className="eyebrow">404</p>
        <h1 className="display mt-6 text-5xl md:text-7xl">This page <span className="muted">has moved on.</span></h1>
        <p className="lede mx-auto mt-6 max-w-md">The page you’re looking for isn’t here, but home is never far.</p>
        <div className="mt-10 flex items-center justify-center gap-8">
          <ButtonLink href="/">Back to home</ButtonLink>
          <ButtonLink href="/contact" variant="link">Contact us</ButtonLink>
        </div>
      </Container>
    </section>
  );
}
