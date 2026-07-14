import "server-only";
import { prisma } from "@/lib/prisma";

export type PublicSiteSettings = {
  companyName: string;
  shortBrandStatement: string;
  companyDescription: string;
  logo: string;
  darkLogo: string;
  lightLogo: string;
  favicon: string;
  defaultOgImage: string;
  contactEmail: string;
  phone: string;
  whatsapp: string;
  address: string;
  businessHours: string;
  socialLinks: string;
  showreelUrl: string;
  heroPosterImage: string;
  mapsUrl: string;
  defaultSeoTitle: string;
  defaultSeoDescription: string;
  footerCopyright: string;
  registrationInfo: string;
};

export const fallbackSiteSettings: PublicSiteSettings = {
  companyName: "Sienwys",
  shortBrandStatement: "Industrial visuals with boardroom polish.",
  companyDescription:
    "Cinematic videography, photography, print artwork and marketing content for mining, industrial and corporate teams.",
  logo: "",
  darkLogo: "",
  lightLogo: "",
  favicon: "/favicon.ico",
  defaultOgImage: "/images/industrial-hero.png",
  contactEmail: "hello@sienwys.co.za",
  phone: "+27 00 000 0000",
  whatsapp: "+27 00 000 0000",
  address: "South Africa. Available for national industrial and corporate projects.",
  businessHours: "Monday to Friday, 08:00-17:00",
  socialLinks: "LinkedIn / Instagram / YouTube",
  showreelUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
  heroPosterImage: "/images/industrial-hero.png",
  mapsUrl: "https://maps.google.com/?q=South%20Africa",
  defaultSeoTitle: "Sienwys | Industrial Videography, Photography, Prints and Marketing",
  defaultSeoDescription:
    "Cinematic videography, photography, print artwork and marketing content for mining, industrial and corporate sectors.",
  footerCopyright: `Copyright ${new Date().getFullYear()} Sienwys. All rights reserved.`,
  registrationInfo: "Demonstration content. Confirm registration details before production launch."
};

export async function getPublicSiteSettings(): Promise<PublicSiteSettings> {
  try {
    const rows = await prisma.siteSetting.findMany();
    return rows.reduce<PublicSiteSettings>(
      (settings, row) => (row.key in settings ? { ...settings, [row.key]: row.value } : settings),
      fallbackSiteSettings
    );
  } catch {
    return fallbackSiteSettings;
  }
}
