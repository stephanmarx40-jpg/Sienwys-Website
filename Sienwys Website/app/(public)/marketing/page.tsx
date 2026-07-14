import { ProjectCard, ServiceStoryRow } from "@/components/Cards";
import { ClosingScene, EmptyState, SectionHeading } from "@/components/Editorial";
import { Hero } from "@/components/Hero";
import { prisma } from "@/lib/prisma";
import { serviceOutcome } from "@/lib/public-content";

export const metadata = {
  title: "Marketing Content",
  description: "Campaign-ready film and photography grounded in real industrial work.",
};

export default async function MarketingPage() {
  const [projects, allServices] = await Promise.all([
    prisma.project.findMany({
      where: { status: "PUBLISHED", categories: { some: { slug: "marketing" } } },
      include: { videos: true },
      take: 6,
      orderBy: { projectDate: "desc" },
    }),
    prisma.service.findMany({
      where: { status: "PUBLISHED" },
      orderBy: [{ featured: "desc" }, { title: "asc" }],
    }),
  ]);
  const matched = allServices.filter((service) =>
    /(marketing|corporate|photo|video|drone|content)/i.test(`${service.title} ${service.summary}`),
  );
  const services = (matched.length ? matched : allServices).slice(0, 6);

  return (
    <main>
      <Hero
        eyebrow="Marketing content / A connected visual language"
        title="A campaign should feel like one story, wherever it appears."
        text="Build film and stills from the real character of the work, then shape them for web, social, recruitment, reports and presentations."
        image="/images/studio-workshop.png"
        primaryHref="/quote"
        primaryLabel="Plan a campaign"
        secondaryHref="/portfolio"
        secondaryLabel="See campaign stories"
        nextSectionId="campaign-purpose"
      />

      <section className="scene-paper section" id="campaign-purpose">
        <div className="container-page grid gap-12 lg:grid-cols-[0.55fr_1.45fr]">
          <p className="eyebrow">More than separate assets</p>
          <div>
            <h2 className="display-copy">
              One considered shoot can give a brand a more coherent way to speak.
            </h2>
            <p className="mt-7 max-w-2xl text-lg leading-8 text-ash">
              Start with the audience and message. The capture plan can then serve the formats and
              channels that matter without losing the truth of the environment.
            </p>
          </div>
        </div>
      </section>

      <section className="scene-mist section">
        <div className="container-page">
          <SectionHeading
            eyebrow="Campaign capabilities"
            title="Choose the practical route into the story."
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
              title="Campaign capabilities are being updated."
              text="Published services will appear here when available."
              href="/contact"
              label="Discuss a campaign"
            />
          )}
        </div>
      </section>

      <section className="scene-ink section">
        <div className="container-wide">
          <SectionHeading
            eyebrow="Campaign stories"
            title="See how the work carries across an audience."
          />
          {projects.length ? (
            <div className="archive-grid">
              {projects.map((project, index) => (
                <ProjectCard project={project} tall={index % 4 === 1} key={project.id} />
              ))}
            </div>
          ) : (
            <EmptyState
              title="No campaign stories are published yet."
              text="Projects assigned to the Marketing category will appear here automatically."
              href="/portfolio"
              label="Explore the complete archive"
            />
          )}
        </div>
      </section>

      <ClosingScene
        title="Give every asset the same point of view."
        text="Begin with the campaign audience, channels and the one idea they should remember."
        href="/quote"
        label="Plan the campaign"
        image="/images/studio-workshop.png"
      />
    </main>
  );
}
