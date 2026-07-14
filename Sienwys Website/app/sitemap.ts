import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const staticRoutes = ["", "/about", "/services", "/portfolio", "/prints", "/marketing", "/clients", "/contact", "/quote"];
  const routes: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${base}${route}`,
    lastModified: new Date()
  }));

  try {
    const [services, projects, prints] = await Promise.all([
      prisma.service.findMany({ where: { status: "PUBLISHED" }, select: { slug: true, updatedAt: true } }),
      prisma.project.findMany({ where: { status: "PUBLISHED" }, select: { slug: true, updatedAt: true } }),
      prisma.printProduct.findMany({ where: { status: "PUBLISHED" }, select: { slug: true, updatedAt: true } })
    ]);

    routes.push(
      ...services.map((item) => ({ url: `${base}/services/${item.slug}`, lastModified: item.updatedAt })),
      ...projects.map((item) => ({ url: `${base}/portfolio/${item.slug}`, lastModified: item.updatedAt })),
      ...prints.map((item) => ({ url: `${base}/prints/${item.slug}`, lastModified: item.updatedAt }))
    );
  } catch {
    return routes;
  }

  return routes;
}
