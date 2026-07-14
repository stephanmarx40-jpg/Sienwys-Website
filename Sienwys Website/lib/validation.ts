import { ContentStatus, EnquiryStatus, EnquiryType } from "@prisma/client";
import { z } from "zod";
import { slugify } from "@/lib/slug";

function trimString(value: unknown) {
  return typeof value === "string" ? value.trim() : value;
}

function emptyStringToUndefined(value: unknown) {
  const trimmed = trimString(value);
  return trimmed === "" ? undefined : trimmed;
}

export function isHttpUrl(value: string) {
  try {
    const parsed = new URL(value);
    return (parsed.protocol === "http:" || parsed.protocol === "https:") && Boolean(parsed.hostname);
  } catch {
    return false;
  }
}

export function isPublicUrlOrPath(value: string) {
  const isLocalPublicPath = value.startsWith("/") && !value.startsWith("//") && !value.includes("\\");
  return isLocalPublicPath || isHttpUrl(value);
}

const publicUrlOrPath = z
  .string()
  .refine(isPublicUrlOrPath, "Use a local path beginning with / or a full http:// or https:// URL.");

const httpUrl = z.string().refine(isHttpUrl, "Use a full http:// or https:// URL.");

export const optionalPublicUrlOrPathSchema = z.preprocess(
  emptyStringToUndefined,
  publicUrlOrPath.optional()
);

export const optionalHttpUrlSchema = z.preprocess(emptyStringToUndefined, httpUrl.optional());

export const requiredPublicUrlOrPathSchema = z.preprocess(
  trimString,
  z
    .string({ required_error: "Image is required." })
    .min(1, "Image is required.")
    .refine(isPublicUrlOrPath, "Use a local path beginning with / or a full http:// or https:// URL.")
);

const optionalUrlListSchema = z
  .preprocess(emptyStringToUndefined, z.string().max(8000).optional())
  .superRefine((value, context) => {
    if (!value) return;
    const invalid = value
      .split(/\r?\n/)
      .map((item) => item.trim())
      .filter(Boolean)
      .find((item) => !isPublicUrlOrPath(item));
    if (invalid) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Each entry must be a local path beginning with / or a full http:// or https:// URL."
      });
    }
  });

const projectVideosSchema = z
  .preprocess(emptyStringToUndefined, z.string().max(5000).optional())
  .superRefine((value, context) => {
    if (!value) return;
    for (const line of value.split(/\r?\n/).map((item) => item.trim()).filter(Boolean)) {
      const parts = line.split("|").map((part) => part.trim());
      const videoUrl = parts.length >= 3 ? parts[2] : line;
      const thumbnail = parts.length >= 4 ? parts[3] : "";
      if (!videoUrl || !isPublicUrlOrPath(videoUrl)) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Each video must use a local path or full http:// or https:// URL."
        });
        return;
      }
      if (thumbnail && !isPublicUrlOrPath(thumbnail)) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Each video thumbnail must use a local path or full http:// or https:// URL."
        });
        return;
      }
    }
  });

const slug = z
  .string()
  .min(2, "Slug is required.")
  .max(180)
  .transform(slugify)
  .pipe(z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens only."));

const decimal = z
  .preprocess(emptyStringToUndefined, z.string().optional())
  .refine((value) => !value || /^\d+(\.\d{1,2})?$/.test(value), "Enter a positive price.")
  .refine((value) => !value || Number(value) >= 0, "Price must be positive.");

const optionalVideoUrlSchema = optionalHttpUrlSchema.refine(
  (value) => !value || /youtube\.com|youtu\.be|vimeo\.com/.test(value),
  "Use a full YouTube or Vimeo URL."
);

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(8, "Password must contain at least 8 characters.")
});

export const contentStatusSchema = z.nativeEnum(ContentStatus);
export const enquiryStatusSchema = z.nativeEnum(EnquiryStatus);
export const enquiryTypeSchema = z.nativeEnum(EnquiryType);

export const projectSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(2, "Enter a title.").max(180),
  slug,
  clientName: z.string().trim().min(2, "Enter a client name.").max(160),
  industry: z.string().trim().min(2, "Enter an industry.").max(120),
  location: z.string().trim().min(2, "Enter a location.").max(160),
  projectDate: z.string().refine((value) => !Number.isNaN(Date.parse(value)), "Enter a valid date."),
  summary: z.string().trim().min(20, "Enter at least 20 characters.").max(500),
  description: z.string().trim().min(40, "Enter at least 40 characters.").max(8000),
  challenges: z.string().trim().min(10, "Enter at least 10 characters.").max(3000),
  approach: z.string().trim().min(10, "Enter at least 10 characters.").max(3000),
  results: z.string().trim().min(10, "Enter at least 10 characters.").max(3000),
  behindScenes: z.string().max(3000).optional(),
  coverImage: requiredPublicUrlOrPathSchema,
  galleryImages: optionalUrlListSchema,
  galleryAlt: z.string().max(180).optional(),
  videos: projectVideosSchema,
  status: contentStatusSchema,
  featured: z.string().optional(),
  metaTitle: z.string().max(180).optional(),
  metaDescription: z.string().max(300).optional(),
  ogImage: optionalPublicUrlOrPathSchema
});

export const serviceSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(2, "Enter a title.").max(180),
  slug,
  summary: z.string().trim().min(20, "Enter at least 20 characters.").max(500),
  description: z.string().trim().min(40, "Enter at least 40 characters.").max(8000),
  heroImage: requiredPublicUrlOrPathSchema,
  galleryImages: optionalUrlListSchema,
  videoUrl: optionalVideoUrlSchema,
  benefits: z.string().trim().min(3, "Add at least one benefit.").max(3000),
  process: z.string().trim().min(3, "Add at least one process step.").max(3000),
  status: contentStatusSchema,
  featured: z.string().optional(),
  metaTitle: z.string().max(180).optional(),
  metaDescription: z.string().max(300).optional(),
  ogImage: optionalPublicUrlOrPathSchema
});

export const printSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(2, "Enter a title.").max(180),
  slug,
  description: z.string().trim().min(30, "Enter at least 30 characters.").max(6000),
  previewImage: requiredPublicUrlOrPathSchema,
  images: optionalUrlListSchema,
  category: z.string().trim().min(2, "Enter a category.").max(120),
  orientation: z.string().trim().min(2, "Enter an orientation.").max(80),
  location: z.string().max(160).optional(),
  printType: z.string().trim().min(2, "Enter a print type.").max(120),
  frameOptions: z.string().max(2000).optional(),
  canvasOptions: z.string().max(2000).optional(),
  acrylicOptions: z.string().max(2000).optional(),
  sizes: z.string().trim().min(2, "Add at least one size.").max(3000),
  startingPrice: decimal,
  priceOnRequest: z.string().optional(),
  availability: z.string().trim().min(2, "Enter availability.").max(120),
  status: contentStatusSchema,
  featured: z.string().optional(),
  metaTitle: z.string().max(180).optional(),
  metaDescription: z.string().max(300).optional(),
  ogImage: optionalPublicUrlOrPathSchema
});

export const clientSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(2, "Enter a client name.").max(160),
  website: optionalHttpUrlSchema,
  logoUrl: requiredPublicUrlOrPathSchema,
  order: z.coerce.number().int().min(0, "Display order cannot be negative."),
  visible: z.string().optional()
});

export const testimonialSchema = z.object({
  id: z.string().optional(),
  clientName: z.string().trim().min(2, "Enter a client name.").max(120),
  clientCompany: z.string().trim().min(2, "Enter a company.").max(160),
  clientPosition: z.string().max(120).optional(),
  quote: z.string().trim().min(10, "Enter at least 10 characters.").max(1000),
  image: optionalPublicUrlOrPathSchema,
  order: z.coerce.number().int().min(0, "Display order cannot be negative."),
  visible: z.string().optional()
});

export const categorySchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(2, "Enter a name.").max(80),
  slug,
  visible: z.string().optional()
});

export const tagSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(2, "Enter a name.").max(80),
  slug
});

export const mediaAssetSchema = z.object({
  filename: z.string().min(1).max(240),
  url: requiredPublicUrlOrPathSchema,
  mimeType: z.enum(["image/jpeg", "image/png", "image/webp", "application/pdf"]),
  size: z.number().int().positive(),
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional(),
  alt: z.string().max(180).optional()
});

export const mediaMetadataSchema = z.object({
  id: z.string().min(1, "Media asset is required."),
  title: z.string().max(180).optional(),
  alt: z.string().max(180, "Alt text must be 180 characters or fewer.").optional(),
  caption: z.string().max(1000, "Caption must be 1000 characters or fewer.").optional()
});

export const quoteSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name.").max(120),
  companyName: z.string().max(140).optional(),
  email: z.string().trim().email("Enter a valid email address."),
  phone: z.string().max(40).optional(),
  requiredService: z.string().trim().min(2, "Select a service.").max(120),
  projectLocation: z.string().max(160).optional(),
  preferredDate: z.string().optional().refine((value) => !value || !Number.isNaN(Date.parse(value)), "Enter a valid date."),
  estimatedBudget: z.string().max(80).optional(),
  description: z.string().trim().min(20, "Enter at least 20 characters.").max(4000),
  deliverables: z.string().max(220).optional(),
  source: z.string().max(240).optional(),
  sourcePage: z.string().max(300).optional(),
  relatedTitle: z.string().max(180).optional(),
  serviceId: z.string().optional(),
  projectId: z.string().optional(),
  printId: z.string().optional(),
  enquiryType: enquiryTypeSchema.default("QUOTE"),
  consent: z.literal("on", { errorMap: () => ({ message: "Consent is required." }) })
});

export const generalEnquirySchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name.").max(120),
  companyName: z.string().max(140).optional(),
  email: z.string().trim().email("Enter a valid email address."),
  phone: z.string().max(40).optional(),
  requiredService: z.string().trim().min(2, "Enter a subject.").max(120),
  description: z.string().trim().min(10, "Enter at least 10 characters.").max(4000),
  source: z.string().max(240).optional(),
  sourcePage: z.string().max(300).optional(),
  relatedTitle: z.string().max(180).optional(),
  serviceId: z.string().optional(),
  projectId: z.string().optional(),
  printId: z.string().optional(),
  enquiryType: enquiryTypeSchema.default("GENERAL"),
  consent: z.literal("on", { errorMap: () => ({ message: "Consent is required." }) })
});

export const enquiryStatusUpdateSchema = z.object({
  id: z.string().min(1, "Enquiry is required."),
  status: enquiryStatusSchema,
  internalNotes: z.string().max(2000, "Internal notes must be 2000 characters or fewer.").optional()
});
