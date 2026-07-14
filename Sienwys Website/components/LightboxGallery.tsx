"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { safeMedia } from "@/lib/public-content";

type GalleryImage = { url: string; alt: string; caption?: string | null };

export function LightboxGallery({ images }: { images: GalleryImage[] }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const openerRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const active = activeIndex == null ? null : images[activeIndex];

  const close = useCallback(() => {
    const index = activeIndex;
    setActiveIndex(null);
    window.setTimeout(() => {
      if (index != null) openerRefs.current[index]?.focus();
    }, 0);
  }, [activeIndex]);

  const move = useCallback(
    (offset: number) => {
      setActiveIndex((current) =>
        current == null ? current : (current + offset + images.length) % images.length,
      );
    },
    [images.length],
  );

  useEffect(() => {
    if (activeIndex == null) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const firstButton = dialogRef.current?.querySelector<HTMLButtonElement>("button");
    firstButton?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") close();
      if (event.key === "ArrowLeft") move(-1);
      if (event.key === "ArrowRight") move(1);
      if (event.key !== "Tab") return;
      const controls = Array.from(dialogRef.current?.querySelectorAll<HTMLElement>("button") ?? []);
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [activeIndex, close, move]);

  if (!images.length) return null;

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-12">
        {images.map((image, index) => {
          const wide = index % 5 === 0;
          const tall = index % 5 === 1;
          return (
            <figure
              className={
                wide ? "lg:col-span-8" : tall ? "lg:col-span-4 lg:row-span-2" : "lg:col-span-4"
              }
              key={`${image.url}-${index}`}
            >
              <button
                ref={(node) => {
                  openerRefs.current[index] = node;
                }}
                type="button"
                className={`story-media group relative block w-full ${tall ? "aspect-[4/5]" : "aspect-[4/3]"}`}
                onClick={() => setActiveIndex(index)}
                aria-label={`Open image ${index + 1} of ${images.length}: ${image.alt}`}
              >
                <Image
                  src={safeMedia(image.url)}
                  alt={image.alt}
                  fill
                  className="object-cover transition group-hover:scale-[1.025]"
                  sizes="(min-width: 1024px) 66vw, 100vw"
                />
              </button>
              {image.caption ? (
                <figcaption className="mt-3 text-sm leading-6 text-ash">{image.caption}</figcaption>
              ) : null}
            </figure>
          );
        })}
      </div>
      {active && activeIndex != null ? (
        <div
          ref={dialogRef}
          className="fixed inset-0 z-[80] grid place-items-center bg-black/95 p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-labelledby="gallery-dialog-title"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) close();
          }}
        >
          <h2 className="sr-only" id="gallery-dialog-title">
            Image {activeIndex + 1} of {images.length}
          </h2>
          <button
            type="button"
            className="absolute right-4 top-4 z-10 grid h-12 w-12 place-items-center border border-white/30 bg-black/60 text-2xl text-white"
            onClick={close}
            aria-label="Close image viewer"
            title="Close"
          >
            &times;
          </button>
          {images.length > 1 ? (
            <button
              type="button"
              className="absolute left-4 top-1/2 z-10 grid h-12 w-12 -translate-y-1/2 place-items-center border border-white/30 bg-black/60 text-xl text-white"
              onClick={() => move(-1)}
              aria-label="Previous image"
              title="Previous image"
            >
              &larr;
            </button>
          ) : null}
          <figure className="grid h-full max-h-[88svh] w-full max-w-6xl grid-rows-[1fr_auto] gap-3">
            <span className="relative block min-h-0 w-full">
              <Image
                src={safeMedia(active.url)}
                alt={active.alt}
                fill
                className="object-contain"
                sizes="100vw"
              />
            </span>
            {active.caption ? (
              <figcaption className="text-center text-sm text-white/75">
                {active.caption}
              </figcaption>
            ) : null}
          </figure>
          {images.length > 1 ? (
            <button
              type="button"
              className="absolute right-4 top-1/2 z-10 grid h-12 w-12 -translate-y-1/2 place-items-center border border-white/30 bg-black/60 text-xl text-white"
              onClick={() => move(1)}
              aria-label="Next image"
              title="Next image"
            >
              &rarr;
            </button>
          ) : null}
        </div>
      ) : null}
    </>
  );
}
