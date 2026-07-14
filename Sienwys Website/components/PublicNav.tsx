"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { PublicSiteSettings } from "@/lib/site-settings";

const links = [
  ["Stories", "/portfolio"],
  ["Services", "/services"],
  ["Prints", "/prints"],
  ["About", "/about"],
  ["Clients", "/clients"],
  ["Contact", "/contact"],
];

export function PublicNav({ settings }: { settings: PublicSiteSettings }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        menuButtonRef.current?.focus();
        return;
      }
      if (event.key !== "Tab") return;
      const navItems = Array.from(navRef.current?.querySelectorAll<HTMLElement>("a[href]") ?? []);
      const focusable = [menuButtonRef.current, ...navItems].filter(Boolean) as HTMLElement[];
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    }

    if (open) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", onKeyDown);
      window.setTimeout(() => firstLinkRef.current?.focus(), 0);
    }
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const usesMediaOpening =
    pathname === "/" ||
    pathname === "/services" ||
    pathname.startsWith("/services/") ||
    pathname === "/marketing" ||
    pathname.startsWith("/portfolio/") ||
    pathname === "/quote/confirmation";
  const solid = scrolled || open || !usesMediaOpening;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b transition ${solid ? "border-white/10 bg-[#0b0d0e] shadow-cinematic" : "border-transparent bg-black/35"}`}
    >
      <a
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[90] focus:bg-copper focus:px-4 focus:py-2 focus:font-bold focus:text-white"
        href="#main-content"
      >
        Skip to content
      </a>
      <div className="container-page flex min-h-20 items-center justify-between gap-5">
        <Link
          href="/"
          className="flex min-h-11 items-center gap-3 font-black text-white"
          onClick={() => setOpen(false)}
        >
          <span
            className="grid h-10 w-10 place-items-center rounded-sm bg-copper text-white"
            aria-hidden="true"
          >
            S
          </span>
          <span>{settings.companyName}</span>
        </Link>
        <button
          ref={menuButtonRef}
          className="relative grid h-11 w-11 place-items-center border border-white/25 lg:hidden"
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="public-navigation"
          aria-label={open ? "Close navigation" : "Open navigation"}
        >
          <span className="sr-only">{open ? "Close" : "Menu"}</span>
          <span
            className={`absolute h-px w-5 bg-white transition ${open ? "rotate-45" : "-translate-y-1.5"}`}
          />
          <span
            className={`absolute h-px w-5 bg-white transition ${open ? "opacity-0" : "opacity-100"}`}
          />
          <span
            className={`absolute h-px w-5 bg-white transition ${open ? "-rotate-45" : "translate-y-1.5"}`}
          />
        </button>
        <nav
          ref={navRef}
          id="public-navigation"
          className={`${open ? "grid" : "hidden"} absolute left-0 right-0 top-20 min-h-[calc(100svh-5rem)] content-center gap-1 border-t border-white/10 bg-coal px-5 py-8 shadow-cinematic lg:static lg:flex lg:min-h-0 lg:items-center lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none`}
          aria-label="Primary navigation"
        >
          {links.map(([label, href], index) => (
            <Link
              ref={index === 0 ? firstLinkRef : undefined}
              className={`border-b px-3 py-4 text-lg font-bold transition hover:text-copper lg:border-b-2 lg:border-transparent lg:py-3 lg:text-sm ${isActive(href) ? "border-copper text-white lg:border-copper" : "border-white/10 text-ash"}`}
              href={href}
              key={href}
              aria-current={isActive(href) ? "page" : undefined}
              onClick={() => setOpen(false)}
            >
              {label}
            </Link>
          ))}
          <Link
            className="button-primary mt-5 lg:ml-2 lg:mt-0"
            href="/quote"
            onClick={() => setOpen(false)}
          >
            Start a brief
          </Link>
        </nav>
      </div>
    </header>
  );
}
