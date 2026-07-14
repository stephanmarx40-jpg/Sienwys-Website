import Image from "next/image";
import Link from "next/link";
import { safeMedia } from "@/lib/public-content";

type HeroProps = {
  eyebrow: string;
  title: string;
  text: string;
  image?: string;
  imagePosition?: string;
  videoUrl?: string;
  primaryHref?: string;
  primaryLabel?: string;
  secondaryHref?: string;
  secondaryLabel?: string;
  showreelHref?: string;
  nextSectionId?: string;
};

function ActionLink({
  href,
  label,
  className,
}: {
  href: string;
  label: string;
  className: string;
}) {
  return /^https?:\/\//i.test(href) ? (
    <a className={className} href={href} target="_blank" rel="noreferrer">
      {label}
    </a>
  ) : (
    <Link className={className} href={href}>
      {label}
    </Link>
  );
}

export function Hero({
  eyebrow,
  title,
  text,
  image = "/images/industrial-hero.png",
  imagePosition = "center",
  videoUrl,
  primaryHref,
  primaryLabel,
  secondaryHref,
  secondaryLabel,
  showreelHref,
  nextSectionId,
}: HeroProps) {
  const canUseVideo = Boolean(videoUrl && /\.(mp4|webm|ogg)(\?.*)?$/i.test(videoUrl));

  return (
    <section className="hero-scene">
      <Image
        src={safeMedia(image)}
        alt=""
        fill
        priority
        className="object-cover"
        style={{ objectPosition: imagePosition }}
        sizes="100vw"
      />
      {canUseVideo ? (
        <video
          className="motion-video absolute inset-0 h-full w-full object-cover"
          src={videoUrl}
          poster={safeMedia(image)}
          muted
          loop
          autoPlay
          playsInline
          preload="metadata"
          aria-hidden="true"
        />
      ) : null}
      <div className="hero-scrim" />
      <div className="hero-horizon" />
      <div className="container-page relative flex min-h-[92svh] items-end pb-20 pt-32">
        <div className="image-reveal max-w-4xl">
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="hero-title">{title}</h1>
          <p className="intro-copy mt-6">{text}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            {primaryHref && primaryLabel ? (
              <ActionLink className="button-primary" href={primaryHref} label={primaryLabel} />
            ) : null}
            {secondaryHref && secondaryLabel ? (
              <ActionLink
                className="button-secondary"
                href={secondaryHref}
                label={secondaryLabel}
              />
            ) : null}
            {showreelHref ? (
              <ActionLink
                className="button-secondary"
                href={showreelHref}
                label="Watch the showreel"
              />
            ) : null}
          </div>
        </div>
      </div>
      {nextSectionId ? (
        <a
          className="absolute bottom-4 right-5 grid h-14 w-11 place-items-center sm:right-8 lg:right-10"
          href={`#${nextSectionId}`}
          aria-label="Continue to the next section"
        >
          <span className="block h-11 w-px bg-copper" aria-hidden="true" />
        </a>
      ) : null}
    </section>
  );
}
