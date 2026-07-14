import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { ProjectCard } from "@/components/Cards";
import { ClosingScene, SectionHeading } from "@/components/Editorial";
import { Hero } from "@/components/Hero";
import { LightboxGallery } from "@/components/LightboxGallery";
import { VideoEmbed } from "@/components/VideoEmbed";
import { prisma } from "@/lib/prisma";
import { safeMedia, serviceOutcome } from "@/lib/public-content";

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const service = await prisma.service.findUnique({ where: { slug: params.slug } });
  const title = service?.metaTitle ?? service?.title;
  const description = service?.metaDescription ?? service?.summary;
  return {
    title,
    description,
    alternates: { canonical: `/services/${params.slug}` },
    openGraph: {
      title,
      description,
      images: [service?.ogImage ?? service?.heroImage ?? "/images/industrial-hero.png"],
    },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function ServiceDetailPage({ params }: { params: { slug: string } }) {
  const service = await prisma.service.findUnique({
    where: { slug: params.slug },
    include: {
      images: { orderBy: { order: "asc" } },
      relatedProjects: { where: { status: "PUBLISHED" }, include: { videos: true }, take: 3 },
    },
  });
  if (!service) {
    const redirect = await prisma.slugRedirect.findUnique({
      where: { entityType_oldSlug: { entityType: "service", oldSlug: params.slug } },
    });
    if (redirect?.newSlug && redirect.newSlug !== params.slug)
      permanentRedirect(`/services/${redirect.newSlug}`);
  }
  if (!service || service.status !== "PUBLISHED") notFound();
  const outcome = serviceOutcome(service.title, service.summary);

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Service",
            name: service.title,
            description: service.summary,
            image: service.heroImage,
          }),
        }}
      />
      <Hero
        eyebrow="Capability"
        title={service.title}
        text={service.summary}
        image={safeMedia(service.heroImage)}
        primaryHref={`/quote?source=service:${service.slug}`}
        primaryLabel="Start this brief"
        secondaryHref="/portfolio"
        secondaryLabel="See the work"
        nextSectionId="service-purpose"
      />

      <section className="scene-paper section" id="service-purpose">
        <div className="container-page">
          <nav className="breadcrumbs mb-14" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <Link href="/services">Services</Link>
            <span aria-hidden="true">/</span>
            <span className="text-bone" aria-current="page">
              {service.title}
            </span>
          </nav>
          <div className="grid gap-12 lg:grid-cols-[0.65fr_1.35fr]">
            <div>
              <p className="eyebrow">The purpose</p>
              <h2 className="section-title">{outcome}</h2>
            </div>
            <div className="self-end">
              <p className="text-lg leading-8 text-ash">{service.description}</p>
              {service.videoUrl ? (
                <div className="mt-8">
                  <VideoEmbed
                    title={service.title}
                    url={service.videoUrl}
                    poster={service.heroImage}
                  />
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      {service.benefits.length ? (
        <section className="scene-charcoal section">
          <div className="container-page grid gap-12 lg:grid-cols-[0.65fr_1.35fr]">
            <div>
              <p className="eyebrow">What it creates</p>
              <h2 className="section-title">A useful story has a job to do.</h2>
            </div>
            <ol className="chapter-list">
              {service.benefits.map((item, index) => (
                <li className="grid gap-4 py-6 sm:grid-cols-[4rem_1fr]" key={`${item}-${index}`}>
                  <span className="story-number text-xl text-copper">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="text-xl leading-8 text-bone">{item}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>
      ) : null}

      {service.process.length ? (
        <section className="scene-mist section">
          <div className="container-page">
            <SectionHeading
              eyebrow="How the story is built"
              title="A clear process from first question to final frame."
              text="The sequence adapts to the site, audience and deliverables while keeping responsibility clear."
            />
            <ol className="grid gap-0 md:grid-cols-2">
              {service.process.map((item, index) => (
                <li
                  className="border-t border-current/20 py-7 md:px-6 md:first:pl-0"
                  key={`${item}-${index}`}
                >
                  <span className="story-number text-sm text-copper">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-3 text-xl font-black text-bone">{item}</h3>
                </li>
              ))}
            </ol>
          </div>
        </section>
      ) : null}

      {service.images.length ? (
        <section className="scene-ink section">
          <div className="container-wide">
            <SectionHeading eyebrow="Visual references" title="See the capability in context." />
            <LightboxGallery images={service.images} />
          </div>
        </section>
      ) : null}

      {service.relatedProjects.length ? (
        <section className="scene-paper section">
          <div className="container-wide">
            <SectionHeading
              eyebrow="Stories made with this capability"
              title="The service becomes real in the work."
              actionHref="/portfolio"
              actionLabel="Explore the archive"
            />
            <div className="grid gap-x-5 gap-y-12 md:grid-cols-3">
              {service.relatedProjects.map((project, index) => (
                <div className={index === 1 ? "md:pt-14" : ""} key={project.id}>
                  <ProjectCard project={project} tall={index === 1} />
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <ClosingScene
        eyebrow="Put it to work"
        title="Let the audience see what the work means."
        text={service.summary}
        href={`/quote?source=service:${service.slug}`}
        label="Start this service brief"
        image={safeMedia(service.heroImage)}
      />
    </main>
  );
}
