import Link from "next/link";
import { PrintCard } from "@/components/Cards";
import { EmptyState } from "@/components/Editorial";
import { prisma } from "@/lib/prisma";

export const metadata = {
  title: "Prints",
  description:
    "A curated collection of Sienwys industrial photographic prints for boardrooms and workspaces.",
};

const collections = [
  "Mining",
  "Steel and Fire",
  "Heavy Equipment",
  "Earth and Dust",
  "Industrial Detail",
  "South African Landscapes",
  "Boardroom",
];
const orientations = ["Landscape", "Portrait"];
const printTypes = ["Canvas", "Framed", "Acrylic"];

type PrintFilters = { category?: string; orientation?: string; type?: string };

function filterHref(current: PrintFilters, key: keyof PrintFilters, value?: string) {
  const params = new URLSearchParams();
  Object.entries({ ...current, [key]: value }).forEach(([name, item]) => {
    if (item) params.set(name, item);
  });
  const query = params.toString();
  return query ? `/prints?${query}` : "/prints";
}

export default async function PrintsPage({ searchParams }: { searchParams: PrintFilters }) {
  const prints = await prisma.printProduct.findMany({
    where: {
      status: "PUBLISHED",
      ...(searchParams.category
        ? { category: { contains: searchParams.category, mode: "insensitive" } }
        : {}),
      ...(searchParams.orientation
        ? { orientation: { contains: searchParams.orientation, mode: "insensitive" } }
        : {}),
      ...(searchParams.type
        ? { printType: { contains: searchParams.type, mode: "insensitive" } }
        : {}),
    },
    orderBy: [{ featured: "desc" }, { title: "asc" }],
  });
  const hasFilters = Boolean(
    searchParams.category || searchParams.orientation || searchParams.type,
  );

  return (
    <main>
      <section className="scene-mist page-opening">
        <div className="page-opening-grid">
          <div>
            <p className="eyebrow">The print room</p>
            <h1 className="editorial-title">Industrial stories, held in a single frame.</h1>
          </div>
          <p className="max-w-xl text-lg leading-8 text-ash lg:justify-self-end">
            A curated collection for boardrooms, receptions and workspaces, with formats and sizes
            selected through enquiry.
          </p>
        </div>

        <div className="mt-14 border-t border-current/20 pt-8">
          <p className="text-sm font-black text-bone">Collection</p>
          <div
            className="mt-2 flex flex-wrap gap-x-5 gap-y-1"
            aria-label="Print collection filters"
          >
            <Link
              className="filter-link"
              aria-current={!searchParams.category ? "true" : undefined}
              href={filterHref(searchParams, "category")}
            >
              All collections
            </Link>
            {collections.map((item) => (
              <Link
                className="filter-link"
                aria-current={searchParams.category === item ? "true" : undefined}
                href={filterHref(searchParams, "category", item)}
                key={item}
              >
                {item}
              </Link>
            ))}
          </div>
          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-1" aria-label="Print format filters">
            <span className="self-center text-sm font-black text-bone">Format</span>
            {orientations.map((item) => (
              <Link
                className="filter-link"
                aria-current={searchParams.orientation === item ? "true" : undefined}
                href={filterHref(searchParams, "orientation", item)}
                key={item}
              >
                {item}
              </Link>
            ))}
            {printTypes.map((item) => (
              <Link
                className="filter-link"
                aria-current={searchParams.type === item ? "true" : undefined}
                href={filterHref(searchParams, "type", item)}
                key={item}
              >
                {item}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="scene-ink section">
        <div className="container-wide">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-5 border-b border-white/15 pb-5">
            <p className="text-sm font-bold text-ash" aria-live="polite">
              {prints.length} {prints.length === 1 ? "artwork" : "artworks"} in view
            </p>
            {hasFilters ? (
              <Link className="text-link" href="/prints">
                Clear filters
              </Link>
            ) : null}
          </div>
          {prints.length ? (
            <div className="grid gap-x-5 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
              {prints.map((print, index) => (
                <div className={index % 3 === 1 ? "lg:pt-20" : ""} key={print.id}>
                  <PrintCard print={print} />
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              title="No artwork matches this selection."
              text="Try another collection or clear the format filters."
              href="/prints"
              label="Return to the full collection"
            />
          )}
        </div>
      </section>
    </main>
  );
}
