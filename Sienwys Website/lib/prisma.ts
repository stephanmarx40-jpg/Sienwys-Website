import { PrismaClient } from "@prisma/client";
import {
  mockClients,
  mockEnquiries,
  mockPrints,
  mockProjects,
  mockServices,
  mockTestimonials
} from "@/lib/mock-data";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

const realPrisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"]
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = realPrisma;
}

const data: Record<string, any[]> = {
  service: mockServices,
  project: mockProjects,
  printProduct: mockPrints,
  testimonial: mockTestimonials,
  client: mockClients,
  enquiry: mockEnquiries,
  mediaAsset: [],
  mediaUsage: [],
  slugRedirect: [],
  category: [],
  tag: [],
  siteSetting: []
};

const fallbackMethods = new Set(["findMany", "findUnique", "findFirst", "count"]);

function matchesWhere(item: any, where: any = {}) {
  return Object.entries(where).every(([key, value]) => {
    if (value === undefined) return true;
    if (key === "id" && typeof value === "object" && value && "not" in value) {
      return item.id !== value.not;
    }
    if (key === "id" || key === "slug" || key === "status" || key === "enquiryStatus" || key === "featured" || key === "visible") {
      return item[key] === value;
    }
    if (typeof value === "object" && value && "contains" in value) {
      return String(item[key] ?? "").toLowerCase().includes(String(value.contains).toLowerCase());
    }
    if (key === "categories" && value && typeof value === "object") {
      const relationFilter = value as { some?: { slug?: string } };
      const slug = relationFilter.some?.slug;
      return slug ? item.categories?.some((category: any) => category.slug === slug) : true;
    }
    return true;
  });
}

function fallback(model: string, method: string, args: any[] = []) {
  const rows = data[model] ?? [];
  const options = args[0] ?? {};
  if (method === "findMany") {
    const filtered = rows.filter((item) => matchesWhere(item, options.where));
    return typeof options.take === "number" ? filtered.slice(0, options.take) : filtered;
  }
  if (method === "findUnique") {
    return rows.find((item) => matchesWhere(item, options.where)) ?? null;
  }
  if (method === "count") {
    return rows.filter((item) => matchesWhere(item, options.where)).length;
  }
  if (method === "create") {
    const created = { id: `${model}-${Date.now()}`, ...(options.data ?? {}), createdAt: new Date(), updatedAt: new Date() };
    rows.unshift(created);
    return created;
  }
  if (method === "update") {
    const found = rows.find((item) => matchesWhere(item, options.where));
    if (found) Object.assign(found, options.data ?? {}, { updatedAt: new Date() });
    return found;
  }
  if (method === "delete") {
    const index = rows.findIndex((item) => matchesWhere(item, options.where));
    return index >= 0 ? rows.splice(index, 1)[0] : null;
  }
  return null;
}

export const prisma = new Proxy(realPrisma as any, {
  get(target, model: string) {
    const delegate = target[model];
    if (!delegate || typeof delegate !== "object" || !(model in data)) {
      return delegate;
    }
    return new Proxy(delegate, {
      get(delegateTarget, method: string) {
        const value = delegateTarget[method];
        if (typeof value !== "function") return value;
        return async (...args: any[]) => {
          try {
            return await value.apply(delegateTarget, args);
          } catch (error) {
            if (!fallbackMethods.has(method)) throw error;
            if (process.env.NODE_ENV === "development") {
              console.warn(`Using mock ${model}.${method} because the database is unavailable.`);
            }
            return fallback(model, method, args);
          }
        };
      }
    });
  }
}) as PrismaClient;
