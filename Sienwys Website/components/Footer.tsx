import Link from "next/link";
import type { PublicSiteSettings } from "@/lib/site-settings";

export function Footer({ settings }: { settings: PublicSiteSettings }) {
  return (
    <footer className="scene-ink border-t border-white/10">
      <div className="container-page py-16">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_0.7fr_0.8fr]">
          <div>
            <p className="font-serif text-4xl text-bone">{settings.companyName}</p>
            <p className="mt-4 max-w-xl leading-7 text-ash">{settings.shortBrandStatement}</p>
          </div>
          <nav
            className="grid content-start grid-cols-2 gap-x-5 gap-y-3 text-sm font-bold text-ash"
            aria-label="Footer navigation"
          >
            <Link href="/portfolio">Stories</Link>
            <Link href="/services">Services</Link>
            <Link href="/prints">Prints</Link>
            <Link href="/about">About</Link>
            <Link href="/clients">Clients</Link>
            <Link href="/contact">Contact</Link>
            <Link href="/admin">Admin</Link>
          </nav>
          <div className="grid content-start gap-3 text-sm text-ash">
            <a href={`mailto:${settings.contactEmail}`}>{settings.contactEmail}</a>
            <a href={`tel:${settings.phone.replace(/\s+/g, "")}`}>{settings.phone}</a>
            <p>{settings.businessHours}</p>
            <p>{settings.socialLinks}</p>
          </div>
        </div>
        <div className="mt-14 flex flex-wrap justify-between gap-4 border-t border-white/10 pt-6 text-xs text-ash">
          <p>{settings.footerCopyright}</p>
          <p>{settings.registrationInfo}</p>
        </div>
      </div>
    </footer>
  );
}
