import { ButtonLink } from "@/components/Button";
import { Container } from "@/components/Section";

export default function NotFound() {
  return (
    <section className="bg-gradient-to-b from-powder to-ivory pb-28 pt-44">
      <Container className="text-center">
        <p className="font-script text-5xl text-deep">a wrong turn</p>
        <h1 className="display mt-4 text-5xl md:text-6xl">This page has <em>moved on.</em></h1>
        <p className="lede mx-auto mt-6 max-w-md">The page you’re looking for isn’t here, but home is never far.</p>
        <div className="mt-10 flex justify-center gap-4">
          <ButtonLink href="/" arrow>Back to Home</ButtonLink>
          <ButtonLink href="/contact" variant="outline">Contact Us</ButtonLink>
        </div>
      </Container>
    </section>
  );
}
