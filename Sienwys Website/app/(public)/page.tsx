import Image from "next/image";
import Link from "next/link";
import { Hero } from "@/components/Hero";
import { PrintCard, ProjectCard, ProjectFeature, ServiceStoryRow } from "@/components/Cards";
import {
  ClientStrip,
  ClosingScene,
  EmptyState,
  QuoteFeature,
  SectionHeading,
} from "@/components/Editorial";
import { prisma } from "@/lib/prisma";
import { safeMedia, serviceOutcome } from "@/lib/public-content";
import { getPublicSiteSettings } from "@/lib/site-settings";

export const revalidate = 60;

export default async function HomePage() {
  const settings = await getPublicSiteSettings();
  const [services, projects, prints, testimonials, clients] = await Promise.all([
    prisma.service.findMany({ where: { status: "PUBLISHED", featured: true }, take: 6 }),
    prisma.project.findMany({
      where: { status: "PUBLISHED", featured: true },
      include: { videos: true },
      take: 8,
      orderBy: { projectDate: "desc" },
    }),
    prisma.printProduct.findMany({ where: { status: "PUBLISHED", featured: true }, take: 3 }),
    prisma.testimonial.findMany({ where: { visible: true }, take: 3, orderBy: { order: "asc" } }),
    prisma.client.findMany({ where: { visible: true }, take: 10, orderBy: { order: "asc" } }),
  ]);

  return (
    <main>
      <Hero
        eyebrow="Sienwys / Film, stills and print"
        title="The work is real. We make its story visible."
        text={settings.companyDescription}
        image={settings.heroPosterImage}
        videoUrl={settings.showreelUrl}
        primaryHref="/portfolio"
        primaryLabel="View the stories"
        secondaryHref="/quote"
        secondaryLabel="Start a brief"
        showreelHref={settings.showreelUrl || undefined}
        nextSectionId="story-start"
      />

      <section className="scene-paper section" id="story-start">
        <div className="container-page grid gap-12 lg:grid-cols-[0.7fr_1.3fr]">
          <div>
            <p className="eyebrow">Why the story matters</p>
            <p className="max-w-sm text-base leading-7 text-ash">{settings.shortBrandStatement}</p>
          </div>
          <div>
            <h2 className="display-copy">
              Behind every operation are decisions, skill and people most audiences never get to
              see.
            </h2>
            <p className="mt-8 max-w-2xl text-lg leading-8 text-ash">
              The work begins by finding that meaning, then shaping film and photography that help
              others understand it.
            </p>
          </div>
        </div>
        <div className="container-wide mt-16 grid gap-5 lg:grid-cols-[1.35fr_0.65fr] lg:items-end">
          <div className="media-frame relative aspect-[16/9] lg:aspect-[16/8]">
            <Image
              src="/images/studio-workshop.png"
              alt="Production workspace prepared for visual planning and print work"
              fill
              className="object-cover"
              sizes="(min-width: 1024px) 70vw, 100vw"
            />
          </div>
          <p className="border-t border-current/20 pt-5 text-sm leading-6 text-ash">
            A frame is chosen for what it reveals. The same discipline carries from field capture
            into editing, campaign assets and physical print.
          </p>
        </div>
      </section>

      <section className="scene-ink section">
        <div className="container-wide">
          <SectionHeading
            eyebrow="Selected stories"
            title="Work with context, not just a cover image."
            text="Each story begins with the environment, the audience and the reason the work needs to be seen."
            actionHref="/portfolio"
            actionLabel="Explore the full archive"
          />
          {projects.length ? (
            <div className="grid gap-24 lg:gap-36">
              {projects.slice(0, 3).map((project, index) => (
                <ProjectFeature
                  project={project}
                  index={index}
                  reverse={index % 2 === 1}
                  priority={index === 0}
                  key={project.id}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              title="Stories are being prepared."
              text="Published project stories will appear here as they are added through the CMS."
              href="/services"
              label="Explore the capabilities"
            />
          )}
        </div>
      </section>

      <section className="scene-charcoal section overflow-hidden">
        <div className="container-wide grid gap-12 lg:grid-cols-[1.25fr_0.75fr] lg:items-center">
          <div className="relative min-h-[520px] overflow-hidden lg:min-h-[720px]">
            <Image
              src="/images/industrial-hero.png"
              alt="Cinema camera positioned above an active industrial operation"
              fill
              className="object-cover object-right"
              sizes="(min-width: 1024px) 65vw, 100vw"
            />
          </div>
          <div className="lg:-ml-24 lg:bg-[#171b1c] lg:p-12">
            <p className="eyebrow">Behind the lens</p>
            <h2 className="section-title">The camera works around the operation.</h2>
            <p className="mt-6 text-lg leading-8 text-ash">
              Good field work starts before record is pressed: understanding access, movement,
              safety expectations and what the audience needs to understand. Capture stays focused;
              the edit gives every shot a reason to remain.
            </p>
            <dl className="mt-10 grid grid-cols-2 gap-5 border-t border-white/15 pt-6 text-sm">
              <div>
                <dt className="font-black text-bone">In the field</dt>
                <dd className="mt-2 text-ash">Plan / observe / capture</dd>
              </div>
              <div>
                <dt className="font-black text-bone">In the edit</dt>
                <dd className="mt-2 text-ash">Select / shape / deliver</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <section className="scene-mist section">
        <div className="container-page">
          <SectionHeading
            eyebrow="What the work enables"
            title="Capabilities led by purpose."
            text="The practical service remains clear. The starting point is what the audience should see, understand or feel."
            actionHref="/services"
            actionLabel="See every capability"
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
              title="Capabilities are being updated."
              text="Published services will appear here when they are available."
              href="/contact"
              label="Talk through a brief"
            />
          )}
        </div>
      </section>

      {projects.length > 3 ? (
        <section className="scene-ink section">
          <div className="container-wide">
            <SectionHeading
              eyebrow="From the archive"
              title="More stories from the field."
              text="A wider view of the industries, people and places documented through the current portfolio."
              actionHref="/portfolio"
              actionLabel="Browse all stories"
            />
            <div className="archive-grid">
              {projects.slice(3).map((project, index) => (
                <ProjectCard project={project} tall={index % 4 === 1} key={project.id} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {prints.length ? (
        <section className="scene-paper section">
          <div className="container-page">
            <SectionHeading
              eyebrow="Stories made physical"
              title="Industrial images that stay in the room."
              text="A curated print collection for boardrooms, workspaces and places where the detail deserves a longer look."
              actionHref="/prints"
              actionLabel="Enter the print collection"
            />
            <div className="grid gap-x-5 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {prints.map((print, index) => (
                <div className={index === 1 ? "lg:pt-16" : ""} key={print.id}>
                  <PrintCard print={print} />
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {clients.length || testimonials.length ? (
        <section className="scene-charcoal section">
          <div className="container-page">
            <p className="eyebrow">Built on trust</p>
            <h2 className="section-title">The strongest proof is a working relationship.</h2>
            {clients.length ? (
              <div className="mt-12">
                <ClientStrip clients={clients} />
              </div>
            ) : null}
            {testimonials[0] ? (
              <div className="mt-16 max-w-5xl">
                <QuoteFeature
                  quote={testimonials[0].quote}
                  name={testimonials[0].clientName}
                  company={testimonials[0].clientCompany}
                  position={testimonials[0].clientPosition}
                />
              </div>
            ) : null}
            <Link className="text-link mt-10" href="/clients">
              See client stories
            </Link>
          </div>
        </section>
      ) : null}

      <ClosingScene
        title="What you build deserves to be understood."
        text="Tell us where the story is, who needs to see it and what the work should make possible."
        href="/quote"
        label="Start the next story"
        image={safeMedia(settings.heroPosterImage)}
      />
    </main>
  );
}
