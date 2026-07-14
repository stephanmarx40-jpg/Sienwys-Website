import Image from "next/image";
import Link from "next/link";
import { ClosingScene, SectionHeading } from "@/components/Editorial";
import { prisma } from "@/lib/prisma";
import { getPublicSiteSettings } from "@/lib/site-settings";

export const metadata = {
  title: "About",
  description: "The perspective, field discipline and visual craft behind Sienwys.",
};

const principles = [
  [
    "Preparation",
    "The brief, access, safety expectations and delivery needs are understood before capture begins.",
  ],
  [
    "Attention",
    "The useful details are often beside the obvious shot: a hand, a surface, a pause or the scale of the environment.",
  ],
  [
    "Purpose",
    "A beautiful frame matters most when it helps someone understand, decide, remember or care.",
  ],
];

const process = [
  "Find the reason behind the brief",
  "Understand the site and the audience",
  "Build a focused capture plan",
  "Film with attention and restraint",
  "Shape the story in the edit",
  "Deliver it for the places it needs to work",
];

export default async function AboutPage() {
  const [settings, services] = await Promise.all([
    getPublicSiteSettings(),
    prisma.service.findMany({
      where: { status: "PUBLISHED" },
      take: 6,
      orderBy: [{ featured: "desc" }, { title: "asc" }],
    }),
  ]);

  return (
    <main>
      <section className="scene-paper page-opening">
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-end">
          <div className="pb-4">
            <p className="eyebrow">About {settings.companyName}</p>
            <h1 className="editorial-title">
              The story is already there. The work is learning how to see it.
            </h1>
            <p className="mt-7 max-w-xl text-lg leading-8 text-ash">
              {settings.companyDescription}
            </p>
          </div>
          <div className="relative min-h-[520px] overflow-hidden lg:min-h-[700px]">
            <Image
              src="/images/industrial-hero.png"
              alt="Cinema camera overlooking an industrial operation"
              fill
              priority
              className="object-cover object-right"
              sizes="(min-width: 1024px) 55vw, 100vw"
            />
          </div>
        </div>
      </section>

      <section className="scene-mist section">
        <div className="container-page grid gap-10 lg:grid-cols-[0.5fr_1.5fr]">
          <p className="eyebrow">A point of view</p>
          <div>
            <h2 className="display-copy">
              Industrial work is full of human decisions. The camera can reveal them without getting
              in their way.
            </h2>
            <p className="mt-8 max-w-2xl text-lg leading-8 text-ash">
              Sienwys approaches each brief as an act of observation first: understand what matters,
              then choose the images that let an audience feel its weight and meaning.
            </p>
          </div>
        </div>
      </section>

      <section className="scene-charcoal section">
        <div className="container-page">
          <SectionHeading
            eyebrow="The craft"
            title="Restraint, readiness and a reason for every frame."
          />
          <div className="chapter-list">
            {principles.map(([title, text], index) => (
              <article
                className="grid gap-4 py-7 lg:grid-cols-[5rem_0.55fr_1.45fr] lg:items-start"
                key={title}
              >
                <span className="story-number text-xl text-copper">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h2 className="text-2xl font-black text-bone">{title}</h2>
                <p className="max-w-2xl leading-7 text-ash">{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="scene-paper section">
        <div className="container-wide grid gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
          <div className="relative min-h-[520px] overflow-hidden">
            <Image
              src="/images/studio-workshop.png"
              alt="Workspace used for visual planning and print preparation"
              fill
              className="object-cover"
              sizes="(min-width: 1024px) 58vw, 100vw"
            />
          </div>
          <div>
            <p className="eyebrow">Across field and studio</p>
            <h2 className="section-title">One story, shaped for every place it needs to live.</h2>
            <p className="mt-6 leading-8 text-ash">
              Capture can become a film, a still library, a campaign or a physical print. The medium
              changes; the attention to meaning stays the same.
            </p>
            {services.length ? (
              <ul className="chapter-list mt-8">
                {services.map((service) => (
                  <li className="py-4" key={service.id}>
                    <Link className="text-link" href={`/services/${service.slug}`}>
                      {service.title}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>
      </section>

      <section className="scene-ink section">
        <div className="container-page grid gap-12 lg:grid-cols-[0.65fr_1.35fr]">
          <div>
            <p className="eyebrow">The working rhythm</p>
            <h2 className="section-title">From first question to final frame.</h2>
          </div>
          <ol className="chapter-list">
            {process.map((item, index) => (
              <li className="grid grid-cols-[4rem_1fr] gap-3 py-5" key={item}>
                <span className="story-number text-copper">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="text-lg font-bold text-bone">{item}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <ClosingScene
        title="Bring the place, the people and the purpose."
        text="That is enough to begin finding the story."
        href="/contact"
        label="Begin the conversation"
      />
    </main>
  );
}
