import Image from "next/image";
import Link from "next/link";
import { ServiceStoryRow } from "@/components/Cards";
import { ClosingScene, EmptyState, SectionHeading } from "@/components/Editorial";
import { Hero } from "@/components/Hero";
import { prisma } from "@/lib/prisma";
import { safeMedia, serviceOutcome } from "@/lib/public-content";

export const metadata = {
  title: "Services",
  description:
    "Film, photography, campaign content and print work shaped around the story an audience needs to understand.",
};

export default async function ServicesPage() {
  const services = await prisma.service.findMany({
    where: { status: "PUBLISHED" },
    orderBy: [{ featured: "desc" }, { title: "asc" }],
  });
  return (
    <main>
      <Hero
        eyebrow="Capabilities / The work behind the story"
        title="Begin with what people need to understand."
        text="Film, photography and print are the tools. The purpose is to make complex work clear, human and worth paying attention to."
        image="/images/studio-workshop.png"
        imagePosition="center"
        primaryHref="/quote"
        primaryLabel="Start a brief"
        secondaryHref="/portfolio"
        secondaryLabel="See the stories"
        nextSectionId="service-index"
      />

      <section className="scene-paper section" id="service-index">
        <div className="container-page">
          <SectionHeading
            eyebrow="Ways of telling it"
            title="A practical capability for every part of the story."
            text="Choose a service by name, or begin with the outcome you need. Each route leads to the same considered planning and delivery process."
          />
          {services.length ? (
            services.map((service, index) => (
              <ServiceStoryRow
                service={service}
                index={index}
                outcome={serviceOutcome(service.title, service.summary)}
                key={service.id}
              />
            ))
          ) : (
            <EmptyState
              title="Services are being prepared."
              text="Published capabilities will appear here when they are available."
              href="/contact"
              label="Talk through the brief"
            />
          )}
        </div>
      </section>

      {services.length ? (
        <section className="scene-charcoal section">
          <div className="container-wide grid gap-5 lg:grid-cols-12">
            {services.slice(0, 3).map((service, index) => (
              <Link
                className={`group ${index === 0 ? "lg:col-span-7" : index === 1 ? "lg:col-span-5 lg:pt-20" : "lg:col-span-12 lg:mx-auto lg:mt-8 lg:w-2/3"}`}
                href={`/services/${service.slug}`}
                key={service.id}
              >
                <div
                  className={`story-media relative ${index === 2 ? "aspect-[16/7]" : "aspect-[4/3]"}`}
                >
                  <Image
                    src={safeMedia(service.heroImage, "/images/studio-workshop.png")}
                    alt={service.title}
                    fill
                    className="object-cover"
                    sizes="(min-width: 1024px) 60vw, 100vw"
                  />
                </div>
                <div className="mt-4 flex items-center justify-between gap-4">
                  <h2 className="text-xl font-black text-bone">{service.title}</h2>
                  <span className="text-copper" aria-hidden="true">
                    &rarr;
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <ClosingScene
        eyebrow="Your brief, in focus"
        title="Start with the reason the work needs to be seen."
        text="Share the audience, environment and outcome. The right production shape follows from there."
        href="/quote"
        label="Shape the brief"
        image="/images/studio-workshop.png"
      />
    </main>
  );
}
