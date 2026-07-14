import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { ProjectCard } from "@/components/Cards";
import { ClosingScene, SectionHeading } from "@/components/Editorial";
import { LightboxGallery } from "@/components/LightboxGallery";
import { VideoEmbed } from "@/components/VideoEmbed";
import { prisma } from "@/lib/prisma";
import { safeMedia } from "@/lib/public-content";

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const project = await prisma.project.findUnique({ where: { slug: params.slug } });
  const title = project?.metaTitle ?? project?.title;
  const description = project?.metaDescription ?? project?.summary;
  return {
    title,
    description,
    alternates: { canonical: `/portfolio/${params.slug}` },
    openGraph: {
      title,
      description,
      images: [project?.ogImage ?? project?.coverImage ?? "/images/industrial-hero.png"],
    },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function ProjectPage({ params }: { params: { slug: string } }) {
  const project = await prisma.project.findUnique({
    where: { slug: params.slug },
    include: {
      images: { orderBy: { order: "asc" } },
      videos: { orderBy: { order: "asc" } },
      categories: true,
      services: true,
    },
  });
  if (!project) {
    const redirect = await prisma.slugRedirect.findUnique({
      where: { entityType_oldSlug: { entityType: "project", oldSlug: params.slug } },
    });
    if (redirect?.newSlug && redirect.newSlug !== params.slug)
      permanentRedirect(`/portfolio/${redirect.newSlug}`);
  }
  if (!project || project.status !== "PUBLISHED") notFound();
  const related = await prisma.project.findMany({
    where: { status: "PUBLISHED", id: { not: project.id } },
    include: { videos: true },
    take: 3,
    orderBy: { projectDate: "desc" },
  });
  const context = [project.industry, project.location].filter(Boolean).join(" / ");
  const services = project.services.map((service) => service.title).join(", ");
  const firstVideo = project.videos[0];
  const remainingVideos = project.videos.slice(1);

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "CreativeWork",
            name: project.title,
            description: project.summary,
            image: project.coverImage,
            client: project.clientName,
          }),
        }}
      />

      <section className="relative min-h-[88svh] overflow-hidden bg-coal">
        <Image
          src={safeMedia(project.coverImage)}
          alt={project.title}
          fill
          priority
          className="object-cover"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-black/45" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/45 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-coal to-transparent" />
        <div className="container-page relative flex min-h-[88svh] items-end pb-20 pt-32">
          <div className="max-w-5xl image-reveal">
            <p className="eyebrow">{context || "Sienwys story"}</p>
            <h1 className="hero-title">{project.title}</h1>
            <p className="intro-copy mt-6">{project.summary}</p>
          </div>
        </div>
      </section>

      <section className="scene-paper section">
        <div className="container-page">
          <nav className="breadcrumbs mb-14" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <Link href="/portfolio">Stories</Link>
            <span aria-hidden="true">/</span>
            <span className="text-bone" aria-current="page">
              {project.title}
            </span>
          </nav>
          <div className="grid gap-12 lg:grid-cols-[0.55fr_1.45fr] lg:gap-20">
            <aside className="lg:sticky lg:top-28 lg:self-start">
              <p className="eyebrow">Field notes</p>
              <dl className="chapter-list text-sm">
                <div className="py-4">
                  <dt className="font-black text-bone">Client</dt>
                  <dd className="mt-1 text-ash">{project.clientName}</dd>
                </div>
                <div className="py-4">
                  <dt className="font-black text-bone">Date</dt>
                  <dd className="mt-1 text-ash">
                    {project.projectDate.toLocaleDateString("en-ZA", {
                      year: "numeric",
                      month: "long",
                    })}
                  </dd>
                </div>
                {services ? (
                  <div className="py-4">
                    <dt className="font-black text-bone">Services</dt>
                    <dd className="mt-1 leading-6 text-ash">{services}</dd>
                  </div>
                ) : null}
                {project.categories.length ? (
                  <div className="py-4">
                    <dt className="font-black text-bone">Story themes</dt>
                    <dd className="mt-1 leading-6 text-ash">
                      {project.categories.map((category) => category.name).join(", ")}
                    </dd>
                  </div>
                ) : null}
              </dl>
              <Link href={`/quote?source=project:${project.slug}`} className="button-primary mt-7">
                Request similar work
              </Link>
            </aside>
            <article className="grid gap-14">
              {project.description ? (
                <section>
                  <p className="eyebrow">01 / The context</p>
                  <h2 className="section-title">What needed to be understood.</h2>
                  <p className="mt-6 max-w-3xl text-lg leading-8 text-ash">{project.description}</p>
                </section>
              ) : null}
              {project.challenges ? (
                <section className="border-t border-current/20 pt-10">
                  <p className="eyebrow">02 / The purpose</p>
                  <h2 className="text-3xl font-black text-bone">The question behind the brief.</h2>
                  <p className="mt-5 text-lg leading-8 text-ash">{project.challenges}</p>
                </section>
              ) : null}
            </article>
          </div>
        </div>
      </section>

      {firstVideo ? (
        <section className="scene-ink section">
          <div className="container-wide">
            <SectionHeading
              eyebrow="03 / The film"
              title={firstVideo.title || project.title}
              text="Watch the story in its intended sequence."
            />
            <VideoEmbed
              title={firstVideo.title || project.title}
              url={firstVideo.url}
              poster={firstVideo.thumbnail ?? project.coverImage}
            />
            {remainingVideos.length ? (
              <div className="mt-5 grid gap-5 md:grid-cols-2">
                {remainingVideos.map((video) => (
                  <VideoEmbed
                    title={video.title || project.title}
                    url={video.url}
                    poster={video.thumbnail ?? project.coverImage}
                    key={video.id}
                  />
                ))}
              </div>
            ) : null}
          </div>
        </section>
      ) : null}

      {project.approach ? (
        <section className="scene-mist section">
          <div className="container-page grid gap-12 lg:grid-cols-[0.7fr_1.3fr]">
            <div>
              <p className="eyebrow">{firstVideo ? "04" : "03"} / The visual approach</p>
              <h2 className="section-title">Every frame earns its place.</h2>
            </div>
            <p className="self-end text-xl leading-9 text-ash">{project.approach}</p>
          </div>
        </section>
      ) : null}

      {project.images.length ? (
        <section className="scene-ink section">
          <div className="container-wide">
            <SectionHeading
              eyebrow="The sequence"
              title="Details, scale and the space between."
              text={`${project.images.length} selected ${project.images.length === 1 ? "frame" : "frames"} from this story.`}
            />
            <LightboxGallery images={project.images} />
          </div>
        </section>
      ) : null}

      {project.results ? (
        <section className="scene-paper section">
          <div className="container-page grid gap-10 lg:grid-cols-[0.55fr_1.45fr]">
            <p className="eyebrow">The result</p>
            <div>
              <h2 className="display-copy">What the story made possible.</h2>
              <p className="mt-7 max-w-3xl text-xl leading-9 text-ash">{project.results}</p>
            </div>
          </div>
        </section>
      ) : null}

      {project.behindScenes ? (
        <section className="scene-charcoal section">
          <div className="container-page grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div className="story-media relative aspect-[4/3]">
              <Image
                src={safeMedia(project.images[project.images.length - 1]?.url, project.coverImage)}
                alt={
                  project.images[project.images.length - 1]?.alt ||
                  `Behind the scenes of ${project.title}`
                }
                fill
                className="object-cover"
                sizes="(min-width: 1024px) 55vw, 100vw"
              />
            </div>
            <div>
              <p className="eyebrow">Behind the lens</p>
              <h2 className="section-title">What happened outside the final frame.</h2>
              <p className="mt-6 text-lg leading-8 text-ash">{project.behindScenes}</p>
            </div>
          </div>
        </section>
      ) : null}

      {related.length ? (
        <section className="scene-ink section">
          <div className="container-wide">
            <SectionHeading
              eyebrow="Continue watching"
              title="Related stories from the archive."
              actionHref="/portfolio"
              actionLabel="View every story"
            />
            <div className="grid gap-x-5 gap-y-12 md:grid-cols-3">
              {related.map((item, index) => (
                <div className={index === 1 ? "md:pt-14" : ""} key={item.id}>
                  <ProjectCard project={item} tall={index === 1} />
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <ClosingScene
        eyebrow="A story of your own"
        title="Show the work from the inside."
        text="Begin with the place, the audience and what they need to understand."
        href={`/quote?source=project:${project.slug}`}
        label="Start a similar brief"
        image={safeMedia(project.coverImage)}
      />
    </main>
  );
}
