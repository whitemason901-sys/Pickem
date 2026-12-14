import type { Metadata } from "next";
import { ButtonLink } from "@/components/Button";
import { Container } from "@/components/Section";

export const metadata: Metadata = {
  title: { absolute: "Page Not Found | Emissaries Real Estate" },
  description:
    "The page you’re looking for isn’t here. Head back to Emissaries Real Estate or get in touch with our team.",
};

export default function NotFound() {
  return (
    <section className="on-serenity border-b border-integrity/10 bg-serenity">
      <Container className="pb-28 pt-44 text-center">
        <p className="eyebrow">404</p>
        <h1 className="display mt-6 text-5xl md:text-7xl">This page <span className="muted">has moved on.</span></h1>
        <p className="lede mx-auto mt-6 max-w-md">Looks like we took a wrong turn. Let’s get you back on track.</p>
        <div className="mt-10 flex items-center justify-center gap-8">
          <ButtonLink href="/">Back to home</ButtonLink>
          <ButtonLink href="/contact" variant="link">Contact us</ButtonLink>
        </div>
      </Container>
    </section>
  );
}
