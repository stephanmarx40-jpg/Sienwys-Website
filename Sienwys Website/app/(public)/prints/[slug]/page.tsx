import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { ClosingScene, SectionHeading } from "@/components/Editorial";
import { LightboxGallery } from "@/components/LightboxGallery";
import { formatMoney } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { safeMedia } from "@/lib/public-content";

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const print = await prisma.printProduct.findUnique({ where: { slug: params.slug } });
  const title = print?.metaTitle ?? print?.title;
  const description = print?.metaDescription ?? print?.description;
  return {
    title,
    description,
    alternates: { canonical: `/prints/${params.slug}` },
    openGraph: {
      title,
      description,
      images: [print?.ogImage ?? print?.previewImage ?? "/images/industrial-hero.png"],
    },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function PrintDetailPage({ params }: { params: { slug: string } }) {
  const print = await prisma.printProduct.findUnique({
    where: { slug: params.slug },
    include: { images: { orderBy: { order: "asc" } }, sizes: true },
  });
  if (!print) {
    const redirect = await prisma.slugRedirect.findUnique({
      where: { entityType_oldSlug: { entityType: "printProduct", oldSlug: params.slug } },
    });
    if (redirect?.newSlug && redirect.newSlug !== params.slug)
      permanentRedirect(`/prints/${redirect.newSlug}`);
  }
  if (!print || print.status !== "PUBLISHED") notFound();
  const price =
    print.priceOnRequest || print.startingPrice == null
      ? "Price on request"
      : `From ${formatMoney(print.startingPrice)}`;
  const materialOptions = [...print.canvasOptions, ...print.acrylicOptions];

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "VisualArtwork",
            name: print.title,
            image: print.previewImage,
            artMedium: print.printType,
          }),
        }}
      />

      <section className="scene-paper page-opening">
        <nav className="breadcrumbs mb-10" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span aria-hidden="true">/</span>
          <Link href="/prints">Prints</Link>
          <span aria-hidden="true">/</span>
          <span className="text-bone" aria-current="page">
            {print.title}
          </span>
        </nav>
        <div className="grid gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
          <div className="relative min-h-[520px] overflow-hidden bg-[#d8d8d2] lg:min-h-[720px]">
            <Image
              src={safeMedia(print.previewImage, "/images/studio-workshop.png")}
              alt={print.title}
              fill
              priority
              className="object-cover"
              sizes="(min-width: 1024px) 58vw, 100vw"
            />
          </div>
          <div>
            <p className="eyebrow">{print.category}</p>
            <h1 className="editorial-title">{print.title}</h1>
            <p className="mt-6 text-lg leading-8 text-ash">{print.description}</p>
            <p className="mt-8 font-serif text-4xl text-bone">{price}</p>
            <p className="mt-2 text-sm text-ash">{print.availability}</p>
            <Link className="button-primary mt-8" href={`/quote?source=print:${print.slug}`}>
              Enquire about this print
            </Link>
          </div>
        </div>
      </section>

      <section className="scene-charcoal section">
        <div className="container-page grid gap-12 lg:grid-cols-[0.6fr_1.4fr]">
          <div>
            <p className="eyebrow">Edition details</p>
            <h2 className="section-title">Made for the space it will live in.</h2>
          </div>
          <div className="grid gap-x-8 sm:grid-cols-2">
            {print.location ? (
              <div className="border-t border-white/15 py-5">
                <p className="text-sm font-black text-bone">Location photographed</p>
                <p className="mt-2 text-ash">{print.location}</p>
              </div>
            ) : null}
            <div className="border-t border-white/15 py-5">
              <p className="text-sm font-black text-bone">Print type</p>
              <p className="mt-2 text-ash">{print.printType}</p>
            </div>
            <div className="border-t border-white/15 py-5">
              <p className="text-sm font-black text-bone">Orientation</p>
              <p className="mt-2 text-ash">{print.orientation}</p>
            </div>
            <div className="border-t border-white/15 py-5">
              <p className="text-sm font-black text-bone">Frame options</p>
              <p className="mt-2 leading-7 text-ash">
                {print.frameOptions.join(", ") || "Available on request"}
              </p>
            </div>
            <div className="border-t border-white/15 py-5 sm:col-span-2">
              <p className="text-sm font-black text-bone">Material options</p>
              <p className="mt-2 leading-7 text-ash">
                {materialOptions.join(", ") || "Available on request"}
              </p>
            </div>
          </div>
        </div>
        {print.sizes.length ? (
          <div className="container-page mt-14">
            <p className="eyebrow">Available sizes</p>
            <div className="chapter-list">
              {print.sizes.map((size) => (
                <div
                  className="flex min-h-16 items-center justify-between gap-5 py-4"
                  key={size.id}
                >
                  <span className="text-lg font-black text-bone">{size.label}</span>
                  <span className="text-sm text-ash">
                    {size.price
                      ? formatMoney(size.price)
                      : size.available !== false
                        ? "Price on request"
                        : "Currently unavailable"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </section>

      <section className="scene-mist section">
        <div className="container-page">
          <SectionHeading
            eyebrow="In context"
            title="A quiet focal point for the room."
            text="This preview is illustrative; final scale, crop, material and framing are confirmed for the selected space."
          />
          <div className="relative aspect-[16/9] overflow-hidden bg-[#69716f] p-8 sm:p-14">
            <div className="relative mx-auto h-full max-w-4xl border-[10px] border-[#171a1a] bg-black shadow-2xl">
              <Image
                src={safeMedia(print.previewImage)}
                alt={`${print.title} illustrative framed preview`}
                fill
                className="object-contain"
                sizes="(min-width: 1024px) 70vw, 100vw"
              />
            </div>
          </div>
        </div>
      </section>

      {print.images.length ? (
        <section className="scene-ink section">
          <div className="container-wide">
            <SectionHeading eyebrow="Closer look" title="Surface, detail and crop." />
            <LightboxGallery images={print.images} />
          </div>
        </section>
      ) : null}

      <ClosingScene
        eyebrow="For a particular space"
        title="Choose the image. Shape the final piece together."
        text="Share the wall, preferred format and approximate size to begin the enquiry."
        href={`/quote?source=print:${print.slug}`}
        label="Enquire about this artwork"
        image={safeMedia(print.previewImage)}
      />
    </main>
  );
}
