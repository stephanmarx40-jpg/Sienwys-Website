import Image from "next/image";
import Link from "next/link";
import { formatMoney } from "@/lib/format";
import { safeMedia } from "@/lib/public-content";

type ProjectSummary = {
  id: string;
  slug: string;
  title: string;
  coverImage?: string | null;
  clientName?: string | null;
  industry?: string | null;
  location?: string | null;
  summary?: string | null;
  videos?: unknown[];
};

export function ServiceCard({ service }: { service: any }) {
  return (
    <Link href={`/services/${service.slug}`} className="story-card group block">
      <div className="story-media aspect-[4/3]">
        <Image
          src={safeMedia(service.heroImage, "/images/studio-workshop.png")}
          alt={service.title}
          fill
          className="object-cover"
          sizes="(min-width: 768px) 50vw, 100vw"
        />
      </div>
      <div className="story-card-copy">
        <p className="story-meta">{service.featured ? "Featured capability" : "Capability"}</p>
        <h3 className="mt-3 text-2xl font-black text-bone">{service.title}</h3>
        {service.summary ? (
          <p className="mt-3 max-w-xl text-sm leading-6 text-ash">{service.summary}</p>
        ) : null}
      </div>
    </Link>
  );
}

export function ServiceStoryRow({
  service,
  index,
  outcome,
}: {
  service: any;
  index: number;
  outcome: string;
}) {
  return (
    <Link className="service-row group" href={`/services/${service.slug}`}>
      <span className="story-number text-xl text-copper" aria-hidden="true">
        {String(index + 1).padStart(2, "0")}
      </span>
      <h3 className="service-row-title text-lg font-black text-bone transition">{service.title}</h3>
      <span className="max-w-2xl leading-7 text-ash">{outcome}</span>
      <span className="text-2xl text-copper" aria-hidden="true">
        &rarr;
      </span>
    </Link>
  );
}

export function ProjectCard({
  project,
  tall = false,
}: {
  project: ProjectSummary;
  tall?: boolean;
}) {
  const meta = [project.clientName, project.location].filter(Boolean).join(" / ");
  return (
    <Link href={`/portfolio/${project.slug}`} className="story-card group block h-full">
      <div className={`story-media ${tall ? "aspect-[4/5]" : "aspect-[16/10]"}`}>
        <Image
          src={safeMedia(project.coverImage)}
          alt={project.title}
          fill
          className="object-cover"
          sizes="(min-width: 1024px) 50vw, 100vw"
        />
        {project.videos?.length ? (
          <span className="absolute right-3 top-3 rounded-sm bg-black/80 px-3 py-2 text-xs font-black text-white">
            Film
          </span>
        ) : null}
      </div>
      <div className="story-card-copy">
        {meta ? <p className="story-meta">{meta}</p> : null}
        <h3 className="mt-3 text-2xl font-black leading-tight text-bone">{project.title}</h3>
        {project.summary ? (
          <p className="mt-3 max-w-xl text-sm leading-6 text-ash">{project.summary}</p>
        ) : null}
      </div>
    </Link>
  );
}

export function ProjectFeature({
  project,
  index,
  reverse = false,
  priority = false,
}: {
  project: ProjectSummary;
  index: number;
  reverse?: boolean;
  priority?: boolean;
}) {
  const context = [project.industry, project.location].filter(Boolean).join(" / ");
  return (
    <article className={`story-feature reveal ${reverse ? "story-feature-reverse" : ""}`}>
      <Link
        className="story-feature-media story-media block aspect-[16/10]"
        href={`/portfolio/${project.slug}`}
      >
        <Image
          src={safeMedia(project.coverImage)}
          alt={project.title}
          fill
          priority={priority}
          className="object-cover"
          sizes="(min-width: 1024px) 66vw, 100vw"
        />
      </Link>
      <div className="story-feature-copy">
        <p className="eyebrow">Story {String(index + 1).padStart(2, "0")}</p>
        <h3 className="text-3xl font-black leading-tight text-bone sm:text-4xl">{project.title}</h3>
        {context ? <p className="story-meta mt-4">{context}</p> : null}
        {project.summary ? <p className="mt-5 leading-7 text-ash">{project.summary}</p> : null}
        <Link className="text-link mt-5" href={`/portfolio/${project.slug}`}>
          Enter the story
        </Link>
      </div>
    </article>
  );
}

export function PrintCard({ print }: { print: any }) {
  const price =
    print.priceOnRequest || print.startingPrice == null
      ? "Price on request"
      : `From ${formatMoney(print.startingPrice)}`;
  return (
    <Link href={`/prints/${print.slug}`} className="print-card group block">
      <div className="print-media aspect-[4/5]">
        <Image
          src={safeMedia(print.previewImage, "/images/studio-workshop.png")}
          alt={print.title}
          fill
          className="object-cover"
          sizes="(min-width: 1024px) 33vw, 50vw"
        />
      </div>
      <div className="print-card-copy">
        <p className="story-meta">
          {[print.category, print.orientation].filter(Boolean).join(" / ")}
        </p>
        <h3 className="mt-3 text-xl font-black text-bone">{print.title}</h3>
        <p className="mt-2 text-sm text-ash">{price}</p>
      </div>
    </Link>
  );
}
