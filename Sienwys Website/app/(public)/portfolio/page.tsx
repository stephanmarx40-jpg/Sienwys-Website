import Link from "next/link";
import { ProjectCard } from "@/components/Cards";
import { EmptyState } from "@/components/Editorial";
import { prisma } from "@/lib/prisma";

export const metadata = {
  title: "Stories",
  description: "A curated archive of Sienwys film, photography and visual storytelling projects.",
};

const fallbackFilters = [
  "Mining",
  "Industrial",
  "Corporate",
  "Photography",
  "Videography",
  "Drone",
  "Marketing",
  "Prints",
];

export default async function PortfolioPage({
  searchParams,
}: {
  searchParams: { category?: string; q?: string };
}) {
  const category = searchParams.category;
  const query = searchParams.q?.trim().toLowerCase();
  const [allProjects, categories] = await Promise.all([
    prisma.project.findMany({
      where: {
        status: "PUBLISHED",
        ...(category ? { categories: { some: { slug: category.toLowerCase() } } } : {}),
      },
      include: { categories: true, videos: true },
      orderBy: { projectDate: "desc" },
    }),
    prisma.category.findMany({ where: { visible: true }, orderBy: { name: "asc" } }),
  ]);
  const projects = query
    ? allProjects.filter((project) =>
        [
          project.title,
          project.clientName,
          project.industry,
          project.location,
          project.summary,
        ].some((value) =>
          String(value ?? "")
            .toLowerCase()
            .includes(query),
        ),
      )
    : allProjects;
  const filters = categories.length
    ? categories
    : fallbackFilters.map((name) => ({ name, slug: name.toLowerCase() }));

  return (
    <main>
      <section className="scene-paper page-opening">
        <div className="page-opening-grid">
          <div>
            <p className="eyebrow">Story archive</p>
            <h1 className="editorial-title">Work shaped by place, people and purpose.</h1>
          </div>
          <p className="max-w-xl text-lg leading-8 text-ash lg:justify-self-end">
            Explore films, stills and campaigns through the context that made each one necessary.
          </p>
        </div>

        <form
          className="mt-14 grid gap-3 border-t border-current/20 pt-8 md:grid-cols-[1fr_auto]"
          action="/portfolio"
        >
          {category ? <input type="hidden" name="category" value={category} /> : null}
          <label className="grid gap-2 font-bold" htmlFor="portfolio-search">
            Search the archive
            <input
              id="portfolio-search"
              className="form-field bg-white/60"
              name="q"
              defaultValue={searchParams.q}
              placeholder="Client, industry, location or story"
            />
          </label>
          <button className="button-primary self-end" type="submit">
            Search
          </button>
        </form>

        <div className="mt-7 flex flex-wrap gap-x-5 gap-y-1" aria-label="Story category filters">
          <Link
            className="filter-link"
            aria-current={!category ? "true" : undefined}
            href={query ? `/portfolio?q=${encodeURIComponent(query)}` : "/portfolio"}
          >
            All stories
          </Link>
          {filters.map((filter) => {
            const href = `/portfolio?category=${filter.slug}${query ? `&q=${encodeURIComponent(query)}` : ""}`;
            return (
              <Link
                className="filter-link"
                aria-current={category === filter.slug ? "true" : undefined}
                href={href}
                key={filter.slug}
              >
                {filter.name}
              </Link>
            );
          })}
        </div>
      </section>

      <section className="scene-ink section">
        <div className="container-wide">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-5 border-b border-white/15 pb-5">
            <p className="text-sm font-bold text-ash" aria-live="polite">
              {projects.length} {projects.length === 1 ? "story" : "stories"} in view
            </p>
            {category || query ? (
              <Link className="text-link" href="/portfolio">
                Clear filters
              </Link>
            ) : null}
          </div>
          {projects.length ? (
            <div className="archive-grid">
              {projects.map((project, index) => (
                <ProjectCard
                  project={project}
                  tall={index % 6 === 1 || index % 6 === 5}
                  key={project.id}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              title="No stories match this view."
              text="Try a different word or return to the complete archive."
              href="/portfolio"
              label="Show every story"
            />
          )}
        </div>
      </section>
    </main>
  );
}
