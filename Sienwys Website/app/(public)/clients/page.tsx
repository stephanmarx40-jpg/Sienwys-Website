import Link from "next/link";
import { ProjectCard } from "@/components/Cards";
import { ClientStrip, ClosingScene, QuoteFeature, SectionHeading } from "@/components/Editorial";
import { prisma } from "@/lib/prisma";

export const metadata = {
  title: "Clients",
  description: "Client relationships, feedback and selected Sienwys stories.",
};

export default async function ClientsPage() {
  const [clients, testimonials, projects] = await Promise.all([
    prisma.client.findMany({ where: { visible: true }, orderBy: { order: "asc" } }),
    prisma.testimonial.findMany({ where: { visible: true }, orderBy: { order: "asc" } }),
    prisma.project.findMany({
      where: { status: "PUBLISHED", featured: true },
      include: { videos: true },
      take: 3,
      orderBy: { projectDate: "desc" },
    }),
  ]);
  const leadQuote = testimonials[0];

  return (
    <main>
      <section className="scene-paper page-opening">
        <div className="page-opening-grid">
          <div>
            <p className="eyebrow">Client relationships</p>
            <h1 className="editorial-title">Trust creates room for better observation.</h1>
          </div>
          <p className="max-w-xl text-lg leading-8 text-ash lg:justify-self-end">
            The best work comes from a clear brief, honest access and a shared understanding of what
            the story needs to do.
          </p>
        </div>
        {clients.length ? (
          <div className="mt-14">
            <ClientStrip clients={clients} />
          </div>
        ) : null}
      </section>

      {leadQuote ? (
        <section className="scene-mist section">
          <div className="container-page grid gap-10 lg:grid-cols-[0.45fr_1.55fr]">
            <div>
              <p className="eyebrow">In their words</p>
              <h2 className="sr-only">Lead client testimonial</h2>
            </div>
            <QuoteFeature
              quote={leadQuote.quote}
              name={leadQuote.clientName}
              company={leadQuote.clientCompany}
              position={leadQuote.clientPosition}
            />
          </div>
        </section>
      ) : null}

      {testimonials.length > 1 ? (
        <section className="scene-charcoal section">
          <div className="container-page">
            <SectionHeading
              eyebrow="Working together"
              title="What clients remember after delivery."
            />
            <div className="grid gap-x-10 lg:grid-cols-2">
              {testimonials.slice(1).map((item) => (
                <figure className="border-t border-white/15 py-8" key={item.id}>
                  <blockquote className="text-xl leading-8 text-bone">
                    &ldquo;{item.quote}&rdquo;
                  </blockquote>
                  <figcaption className="mt-5 text-sm font-bold text-ash">
                    {item.clientName}
                    {item.clientPosition ? `, ${item.clientPosition}` : ""} / {item.clientCompany}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {projects.length ? (
        <section className="scene-ink section">
          <div className="container-wide">
            <SectionHeading
              eyebrow="Relationships in the work"
              title="Selected stories made together."
              actionHref="/portfolio"
              actionLabel="Explore every story"
            />
            <div className="grid gap-x-5 gap-y-12 md:grid-cols-3">
              {projects.map((project, index) => (
                <div className={index === 1 ? "md:pt-14" : ""} key={project.id}>
                  <ProjectCard project={project} tall={index === 1} />
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <ClosingScene
        title="A strong story begins with a clear relationship."
        text="Share the context, the constraints and what the work needs to achieve."
        href="/quote"
        label="Start a brief"
      />
    </main>
  );
}
