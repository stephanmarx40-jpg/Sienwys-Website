import Image from "next/image";
import Link from "next/link";

export function SectionHeading({
  eyebrow,
  title,
  text,
  actionHref,
  actionLabel,
}: {
  eyebrow: string;
  title: string;
  text?: string;
  actionHref?: string;
  actionLabel?: string;
}) {
  return (
    <div className="mb-12 grid gap-6 lg:grid-cols-[1fr_0.7fr] lg:items-end">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2 className="section-title">{title}</h2>
      </div>
      <div className="lg:justify-self-end">
        {text ? <p className="max-w-xl text-base leading-7 text-ash">{text}</p> : null}
        {actionHref && actionLabel ? (
          <Link className="text-link mt-4" href={actionHref}>
            {actionLabel}
          </Link>
        ) : null}
      </div>
    </div>
  );
}

export function ClosingScene({
  eyebrow = "The next story",
  title,
  text,
  href = "/quote",
  label = "Start a conversation",
  image = "/images/industrial-hero.png",
}: {
  eyebrow?: string;
  title: string;
  text?: string;
  href?: string;
  label?: string;
  image?: string;
}) {
  return (
    <section className="relative min-h-[72svh] overflow-hidden bg-coal">
      <Image src={image} alt="" fill className="object-cover" sizes="100vw" />
      <div className="absolute inset-0 bg-black/65" />
      <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/45 to-transparent" />
      <div className="container-page relative flex min-h-[72svh] items-center py-24">
        <div className="max-w-4xl">
          <p className="eyebrow">{eyebrow}</p>
          <h2 className="editorial-title">{title}</h2>
          {text ? <p className="intro-copy mt-6">{text}</p> : null}
          <Link className="button-primary mt-8" href={href}>
            {label}
          </Link>
        </div>
      </div>
    </section>
  );
}

export function EmptyState({
  title,
  text,
  href,
  label,
}: {
  title: string;
  text: string;
  href: string;
  label: string;
}) {
  return (
    <div className="section-rule mt-10 py-12">
      <h2 className="text-2xl font-black text-bone">{title}</h2>
      <p className="mt-3 max-w-xl leading-7 text-ash">{text}</p>
      <Link className="text-link mt-5" href={href}>
        {label}
      </Link>
    </div>
  );
}

export function ClientStrip({
  clients,
}: {
  clients: Array<{ id: string; name: string; logoUrl?: string | null }>;
}) {
  if (!clients.length) return null;
  return (
    <div className="client-strip" role="list" aria-label="Selected clients">
      {clients.map((client) => {
        const hasClientLogo = Boolean(client.logoUrl && !client.logoUrl.startsWith("/images/"));
        return (
          <div role="listitem" key={client.id}>
            {hasClientLogo ? (
              <Image
                src={client.logoUrl!}
                alt={`${client.name} logo`}
                width={144}
                height={64}
                className="max-h-14 w-auto object-contain grayscale"
              />
            ) : (
              <span className="font-black">{client.name}</span>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function QuoteFeature({
  quote,
  name,
  company,
  position,
}: {
  quote: string;
  name: string;
  company: string;
  position?: string | null;
}) {
  return (
    <figure>
      <blockquote className="quote-feature">&ldquo;{quote}&rdquo;</blockquote>
      <figcaption className="mt-8 text-sm font-bold text-ash">
        <span className="text-bone">{name}</span>
        {position ? `, ${position}` : ""} / {company}
      </figcaption>
    </figure>
  );
}
