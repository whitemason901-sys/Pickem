import Image, { type StaticImageData } from "next/image";
import { images } from "@/content/images";
import { ButtonLink } from "./Button";
import { Reveal } from "./Reveal";
import { Container } from "./Section";

/** The quiet invitation that ends most pages: sand panel, arched window. */
export function ClosingCta({
  title = (
    <>
      Your next chapter <em className="text-deep">starts somewhere.</em>
    </>
  ),
  body = "Tell us a little about where you are and where you hope to be. We will take it from there, at your pace.",
  cta = "Let’s Find It Together",
  href = "/contact",
  image = images.interiorBedroom,
  alt = "A calm, light-filled bedroom with tall windows",
}: {
  title?: React.ReactNode;
  body?: string;
  cta?: string;
  href?: string;
  image?: StaticImageData;
  alt?: string;
}) {
  return (
    <section className="pb-20 pt-24 md:pb-28 md:pt-32">
      <Container>
        <div className="relative overflow-hidden rounded-[2rem] bg-sand/70 md:rounded-[2.75rem]">
          <div aria-hidden className="pointer-events-none absolute -left-24 -top-24 size-80 rounded-full bg-powder/70 blur-3xl" />
          <div className="relative grid items-center gap-12 p-8 sm:p-12 md:grid-cols-12 md:gap-8 lg:p-16">
            <Reveal className="md:col-span-6 lg:col-span-6 lg:pl-6">
              <p className="font-script text-4xl text-deep md:text-5xl">wherever it leads</p>
              <h2 className="display mt-4 text-[2.6rem] sm:text-5xl md:text-[3.6rem]">{title}</h2>
              <p className="lede mt-6 max-w-md">{body}</p>
              <div className="mt-10">
                <ButtonLink href={href} arrow>{cta}</ButtonLink>
              </div>
            </Reveal>
            <Reveal delay={150} className="md:col-span-6 lg:col-span-5 lg:col-start-8">
              <div className="arch relative mx-auto aspect-[4/5] w-full max-w-[420px] overflow-hidden bg-powder">
                <Image src={image} alt={alt} fill placeholder="blur" sizes="(min-width: 768px) 34vw, 90vw" className="object-cover" />
              </div>
            </Reveal>
          </div>
        </div>
      </Container>
    </section>
  );
}
