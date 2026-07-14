"use server";

import { ContentStatus, EnquiryStatus, EnquiryType } from "@prisma/client";
import { headers } from "next/headers";
import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { actionErrorResult } from "@/lib/action-errors";
import {
  failureResult,
  fieldFailureResult,
  submittedValues,
  successResult,
  validationResult,
  type ActionResult
} from "@/lib/action-result";
import { createSession, destroySession, requireAdmin, verifyLogin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rate-limit";
import { savePrivateAttachment } from "@/lib/storage";
import {
  categorySchema,
  clientSchema,
  enquiryStatusUpdateSchema,
  generalEnquirySchema,
  loginSchema,
  mediaMetadataSchema,
  printSchema,
  projectSchema,
  quoteSchema,
  serviceSchema,
  tagSchema,
  testimonialSchema
} from "@/lib/validation";

function formString(formData: FormData, key: string, fallback = "") {
  const value = formData.get(key);
  return typeof value === "string" ? value : fallback;
}

function formObject(formData: FormData) {
  return Object.fromEntries(formData.entries());
}

function lines(formData: FormData, key: string) {
  return formString(formData, key)
    .split(/\r?\n/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function statusFromForm(formData: FormData) {
  return formString(formData, "status", "DRAFT") === ContentStatus.PUBLISHED
    ? ContentStatus.PUBLISHED
    : ContentStatus.DRAFT;
}

function revalidateCms() {
  revalidatePath("/");
  revalidatePath("/services");
  revalidatePath("/portfolio");
  revalidatePath("/prints");
  revalidatePath("/clients");
  revalidateTag("cms");
}

export async function loginAction(
  _previousState: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const values = submittedValues(formData);
  const parsed = loginSchema.safeParse(formObject(formData));
  if (!parsed.success) return validationResult(parsed.error, values);

  try {
    const user = await verifyLogin(parsed.data.email, parsed.data.password);
    if (!user) return failureResult("Email or password is incorrect.", values);
    await createSession(user.id);
  } catch (error) {
    return actionErrorResult(error, { context: "loginAction", values });
  }

  redirect("/admin");
}

export async function logoutAction() {
  destroySession();
  redirect("/admin/login");
}

export async function submitQuote(
  _previousState: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const values = submittedValues(formData);
  try {
    const ip = headers().get("x-forwarded-for") ?? "local";
    if (!(await checkRateLimit(ip))) {
      return failureResult("Too many requests. Please wait a moment and try again.", values);
    }
  } catch (error) {
    return actionErrorResult(error, { context: "submitQuote.rateLimit", values });
  }

  const raw = formObject(formData);
  const parsedResult =
    raw.enquiryType === EnquiryType.GENERAL
      ? generalEnquirySchema.safeParse(raw)
      : quoteSchema.safeParse(raw);
  if (!parsedResult.success) return validationResult(parsedResult.error, values);

  const parsed = parsedResult.data;
  const quoteFields = parsed as typeof parsed &
    Partial<{
      projectLocation: string;
      preferredDate: string;
      estimatedBudget: string;
      deliverables: string;
    }>;

  try {
    const file = formData.get("attachment");
    const saved = file instanceof File && file.size > 0 ? await savePrivateAttachment(file) : null;

    await prisma.enquiry.create({
      data: {
        fullName: parsed.fullName,
        companyName: parsed.companyName,
        email: parsed.email,
        phone: parsed.phone,
        requiredService: parsed.requiredService,
        projectLocation: quoteFields.projectLocation,
        preferredDate: quoteFields.preferredDate ? new Date(quoteFields.preferredDate) : null,
        estimatedBudget: quoteFields.estimatedBudget,
        description: parsed.description,
        deliverables: quoteFields.deliverables,
        consent: true,
        source: parsed.source ?? "quote",
        sourcePage: parsed.sourcePage,
        relatedTitle: parsed.relatedTitle,
        serviceId: parsed.serviceId,
        projectId: parsed.projectId,
        printId: parsed.printId,
        enquiryType: parsed.enquiryType,
        attachments: saved ? { create: saved } : undefined,
        history: { create: { newStatus: EnquiryStatus.NEW, note: "Enquiry submitted" } }
      }
    });
  } catch (error) {
    return actionErrorResult(error, { context: "submitQuote", values });
  }

  redirect("/quote/confirmation");
}

export async function saveProject(
  _previousState: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  await requireAdmin();
  const values = submittedValues(formData);
  const parsedResult = projectSchema.safeParse(formObject(formData));
  if (!parsedResult.success) return validationResult(parsedResult.error, values);

  const parsed = parsedResult.data;
  const id = parsed.id ?? "";
  const gallery = lines(formData, "galleryImages");
  const videos = lines(formData, "videos").map((line, order) => {
    const [title, provider, url, thumbnail] = line.split("|").map((part) => part?.trim());
    return {
      title: title || `Video ${order + 1}`,
      provider: provider || "YouTube",
      url: url || line,
      thumbnail: thumbnail || null,
      order
    };
  });
  const categoryIds = formData.getAll("categoryIds").map(String);
  const tagIds = formData.getAll("tagIds").map(String);
  const serviceIds = formData.getAll("serviceIds").map(String);
  const status = statusFromForm(formData);
  const payload = {
    title: parsed.title,
    slug: parsed.slug,
    clientName: parsed.clientName,
    industry: parsed.industry,
    location: parsed.location,
    projectDate: new Date(parsed.projectDate),
    summary: parsed.summary,
    description: parsed.description,
    challenges: parsed.challenges,
    approach: parsed.approach,
    results: parsed.results,
    behindScenes: parsed.behindScenes,
    coverImage: parsed.coverImage,
    status,
    featured: formData.get("featured") === "on",
    metaTitle: parsed.metaTitle,
    metaDescription: parsed.metaDescription,
    ogImage: parsed.ogImage
  };

  try {
    if (await slugInUse("project", parsed.slug, id)) {
      return fieldFailureResult("slug", "This slug is already in use.", values);
    }

    let savedProject;
    if (id) {
      await recordSlugRedirect("project", id, parsed.slug, status);
      savedProject = await prisma.project.update({
        where: { id },
        data: {
          ...payload,
          images: {
            deleteMany: {},
            create: gallery.map((url, order) => ({
              url,
              alt: formString(formData, "galleryAlt") || payload.title,
              order
            }))
          },
          videos: { deleteMany: {}, create: videos },
          categories: { set: categoryIds.map((categoryId) => ({ id: categoryId })) },
          tags: { set: tagIds.map((tagId) => ({ id: tagId })) },
          services: { set: serviceIds.map((serviceId) => ({ id: serviceId })) }
        }
      });
    } else {
      savedProject = await prisma.project.create({
        data: {
          ...payload,
          images: {
            create: gallery.map((url, order) => ({
              url,
              alt: formString(formData, "galleryAlt") || payload.title,
              order
            }))
          },
          videos: { create: videos },
          categories: { connect: categoryIds.map((categoryId) => ({ id: categoryId })) },
          tags: { connect: tagIds.map((tagId) => ({ id: tagId })) },
          services: { connect: serviceIds.map((serviceId) => ({ id: serviceId })) }
        }
      });
    }
    await syncMediaUsage("project", savedProject.id, [
      ["coverImage", payload.coverImage],
      ["ogImage", payload.ogImage],
      ...gallery.map((url) => ["gallery", url] as [string, string | undefined])
    ]);
  } catch (error) {
    return actionErrorResult(error, { context: "saveProject", uniqueField: "slug", values });
  }

  revalidateCms();
  redirect("/admin/projects?saved=1");
}

export async function saveService(
  _previousState: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  await requireAdmin();
  const values = submittedValues(formData);
  const parsedResult = serviceSchema.safeParse(formObject(formData));
  if (!parsedResult.success) return validationResult(parsedResult.error, values);

  const parsed = parsedResult.data;
  const id = parsed.id ?? "";
  const projectIds = formData.getAll("projectIds").map(String);
  const status = statusFromForm(formData);
  const gallery = lines(formData, "galleryImages");
  const payload = {
    title: parsed.title,
    slug: parsed.slug,
    summary: parsed.summary,
    description: parsed.description,
    heroImage: parsed.heroImage,
    videoUrl: parsed.videoUrl || null,
    benefits: lines(formData, "benefits"),
    process: lines(formData, "process"),
    status,
    featured: formData.get("featured") === "on",
    metaTitle: parsed.metaTitle,
    metaDescription: parsed.metaDescription,
    ogImage: parsed.ogImage
  };

  try {
    if (await slugInUse("service", parsed.slug, id)) {
      return fieldFailureResult("slug", "This slug is already in use.", values);
    }

    let savedService;
    if (id) {
      await recordSlugRedirect("service", id, parsed.slug, status);
      savedService = await prisma.service.update({
        where: { id },
        data: {
          ...payload,
          images: {
            deleteMany: {},
            create: gallery.map((url, order) => ({ url, alt: payload.title, order }))
          },
          relatedProjects: { set: projectIds.map((projectId) => ({ id: projectId })) }
        }
      });
    } else {
      savedService = await prisma.service.create({
        data: {
          ...payload,
          images: { create: gallery.map((url, order) => ({ url, alt: payload.title, order })) },
          relatedProjects: { connect: projectIds.map((projectId) => ({ id: projectId })) }
        }
      });
    }
    await syncMediaUsage("service", savedService.id, [
      ["heroImage", payload.heroImage],
      ["ogImage", payload.ogImage],
      ...gallery.map((url) => ["gallery", url] as [string, string | undefined])
    ]);
  } catch (error) {
    return actionErrorResult(error, { context: "saveService", uniqueField: "slug", values });
  }

  revalidateCms();
  redirect("/admin/services?saved=1");
}

export async function savePrint(
  _previousState: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  await requireAdmin();
  const values = submittedValues(formData);
  const parsedResult = printSchema.safeParse(formObject(formData));
  if (!parsedResult.success) return validationResult(parsedResult.error, values);

  const parsed = parsedResult.data;
  const id = parsed.id ?? "";
  const status = statusFromForm(formData);
  const images = lines(formData, "images");
  const sizes = lines(formData, "sizes").map((line) => {
    const [label, price] = line.split("|").map((part) => part?.trim());
    return { label, price: price || undefined, available: true };
  });
  const payload = {
    title: parsed.title,
    slug: parsed.slug,
    description: parsed.description,
    previewImage: parsed.previewImage,
    category: parsed.category,
    orientation: parsed.orientation,
    location: parsed.location,
    printType: parsed.printType,
    frameOptions: lines(formData, "frameOptions"),
    canvasOptions: lines(formData, "canvasOptions"),
    acrylicOptions: lines(formData, "acrylicOptions"),
    startingPrice: parsed.startingPrice,
    priceOnRequest: parsed.priceOnRequest === "on",
    availability: parsed.availability,
    status,
    featured: formData.get("featured") === "on",
    metaTitle: parsed.metaTitle,
    metaDescription: parsed.metaDescription,
    ogImage: parsed.ogImage
  };

  try {
    if (await slugInUse("printProduct", parsed.slug, id)) {
      return fieldFailureResult("slug", "This slug is already in use.", values);
    }

    let savedPrint;
    if (id) {
      await recordSlugRedirect("printProduct", id, parsed.slug, status);
      savedPrint = await prisma.printProduct.update({
        where: { id },
        data: {
          ...payload,
          images: {
            deleteMany: {},
            create: images.map((url, order) => ({ url, alt: payload.title, order }))
          },
          sizes: { deleteMany: {}, create: sizes }
        }
      });
    } else {
      savedPrint = await prisma.printProduct.create({
        data: {
          ...payload,
          images: { create: images.map((url, order) => ({ url, alt: payload.title, order })) },
          sizes: { create: sizes }
        }
      });
    }
    await syncMediaUsage("printProduct", savedPrint.id, [
      ["previewImage", payload.previewImage],
      ["ogImage", payload.ogImage],
      ...images.map((url) => ["gallery", url] as [string, string | undefined])
    ]);
  } catch (error) {
    return actionErrorResult(error, { context: "savePrint", uniqueField: "slug", values });
  }

  revalidateCms();
  redirect("/admin/prints?saved=1");
}

export async function deleteEntity(
  model: "project" | "service" | "printProduct",
  id: string,
  _previousState: ActionResult,
  _formData: FormData
): Promise<ActionResult> {
  await requireAdmin();
  try {
    if (model === "project") await prisma.project.delete({ where: { id } });
    if (model === "service") await prisma.service.delete({ where: { id } });
    if (model === "printProduct") await prisma.printProduct.delete({ where: { id } });
  } catch (error) {
    return actionErrorResult(error, { context: `deleteEntity.${model}` });
  }
  revalidateCms();
  return successResult("Item deleted.");
}

export async function saveTestimonial(
  _previousState: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  await requireAdmin();
  const values = submittedValues(formData);
  const parsedResult = testimonialSchema.safeParse(formObject(formData));
  if (!parsedResult.success) return validationResult(parsedResult.error, values);

  const parsed = parsedResult.data;
  const id = parsed.id ?? "";
  const data = {
    clientName: parsed.clientName,
    clientCompany: parsed.clientCompany,
    clientPosition: parsed.clientPosition,
    quote: parsed.quote,
    image: parsed.image || null,
    order: parsed.order,
    visible: parsed.visible === "on"
  };
  try {
    const savedTestimonial = id
      ? await prisma.testimonial.update({ where: { id }, data })
      : await prisma.testimonial.create({ data });
    await syncMediaUsage("testimonial", savedTestimonial.id, [["image", data.image ?? undefined]]);
  } catch (error) {
    return actionErrorResult(error, { context: "saveTestimonial", values });
  }
  revalidateCms();
  redirect("/admin/testimonials?saved=1");
}

export async function saveClient(
  _previousState: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  await requireAdmin();
  const values = submittedValues(formData);
  const parsedResult = clientSchema.safeParse(formObject(formData));
  if (!parsedResult.success) return validationResult(parsedResult.error, values);

  const parsed = parsedResult.data;
  const id = parsed.id ?? "";
  const data = {
    name: parsed.name,
    website: parsed.website || null,
    logoUrl: parsed.logoUrl,
    order: parsed.order,
    visible: parsed.visible === "on"
  };
  try {
    const savedClient = id
      ? await prisma.client.update({ where: { id }, data })
      : await prisma.client.create({ data });
    await syncMediaUsage("client", savedClient.id, [["logoUrl", data.logoUrl]]);
  } catch (error) {
    return actionErrorResult(error, { context: "saveClient", values });
  }
  revalidateCms();
  redirect("/admin/clients?saved=1");
}

export async function saveCategory(
  _previousState: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  await requireAdmin();
  const values = submittedValues(formData);
  const parsedResult = categorySchema.safeParse(formObject(formData));
  if (!parsedResult.success) return validationResult(parsedResult.error, values);

  const parsed = parsedResult.data;
  const id = parsed.id ?? "";
  try {
    if (await slugInUse("category", parsed.slug, id)) {
      return fieldFailureResult("slug", "This slug is already in use.", values);
    }
    const data = { name: parsed.name, slug: parsed.slug, visible: parsed.visible === "on" };
    if (id) await prisma.category.update({ where: { id }, data });
    else await prisma.category.create({ data });
  } catch (error) {
    return actionErrorResult(error, { context: "saveCategory", uniqueField: "slug", values });
  }
  revalidateCms();
  redirect("/admin/categories?saved=1");
}

export async function saveTag(
  _previousState: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  await requireAdmin();
  const values = submittedValues(formData);
  const parsedResult = tagSchema.safeParse(formObject(formData));
  if (!parsedResult.success) return validationResult(parsedResult.error, values);

  const parsed = parsedResult.data;
  const id = parsed.id ?? "";
  try {
    if (await slugInUse("tag", parsed.slug, id)) {
      return fieldFailureResult("slug", "This slug is already in use.", values);
    }
    const data = { name: parsed.name, slug: parsed.slug };
    if (id) await prisma.tag.update({ where: { id }, data });
    else await prisma.tag.create({ data });
  } catch (error) {
    return actionErrorResult(error, { context: "saveTag", uniqueField: "slug", values });
  }
  revalidateCms();
  redirect("/admin/tags?saved=1");
}

export async function deleteSimpleEntity(
  model: "testimonial" | "client" | "category" | "tag",
  id: string,
  _previousState: ActionResult,
  _formData: FormData
): Promise<ActionResult> {
  await requireAdmin();
  try {
    if (model === "testimonial") await prisma.testimonial.delete({ where: { id } });
    if (model === "client") await prisma.client.delete({ where: { id } });
    if (model === "category") await prisma.category.delete({ where: { id } });
    if (model === "tag") await prisma.tag.delete({ where: { id } });
  } catch (error) {
    return actionErrorResult(error, { context: `deleteSimpleEntity.${model}` });
  }
  revalidateCms();
  return successResult("Item deleted.");
}

export async function saveMediaMetadata(
  _previousState: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  await requireAdmin();
  const values = submittedValues(formData);
  const parsedResult = mediaMetadataSchema.safeParse(formObject(formData));
  if (!parsedResult.success) return validationResult(parsedResult.error, values);

  const parsed = parsedResult.data;
  try {
    const current = await prisma.mediaAsset.findUnique({ where: { id: parsed.id } });
    if (!current) return failureResult("This item could not be found.", values);
    await prisma.mediaAsset.update({
      where: { id: parsed.id },
      data: {
        title: parsed.title?.trim() || null,
        alt: parsed.alt?.trim() || null,
        caption: parsed.caption?.trim() || null
      }
    });
  } catch (error) {
    return actionErrorResult(error, { context: "saveMediaMetadata", values });
  }
  revalidatePath("/admin/media");
  return successResult("Media metadata saved.");
}

export async function deleteMediaAsset(
  id: string,
  _previousState: ActionResult,
  _formData: FormData
): Promise<ActionResult> {
  await requireAdmin();
  try {
    const usage = await prisma.mediaUsage.count({ where: { mediaId: id } });
    if (usage > 0) return failureResult("This media asset is in use and cannot be deleted.");
    await prisma.mediaAsset.delete({ where: { id } });
  } catch (error) {
    return actionErrorResult(error, { context: "deleteMediaAsset" });
  }
  revalidatePath("/admin/media");
  return successResult("Media asset deleted.");
}

export async function updateEnquiryStatus(
  _previousState: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const admin = await requireAdmin();
  const values = submittedValues(formData);
  const parsedResult = enquiryStatusUpdateSchema.safeParse(formObject(formData));
  if (!parsedResult.success) return validationResult(parsedResult.error, values);

  const parsed = parsedResult.data;
  try {
    await prisma.$transaction(async (transaction) => {
      const existing = await transaction.enquiry.findUnique({
        where: { id: parsed.id },
        select: { enquiryStatus: true }
      });
      if (!existing) {
        const error = new Error("Enquiry not found.") as Error & { code: string };
        error.code = "P2025";
        throw error;
      }
      await transaction.enquiry.update({
        where: { id: parsed.id },
        data: {
          enquiryStatus: parsed.status,
          internalNotes: parsed.internalNotes,
          history: {
            create: {
              previousStatus: existing.enquiryStatus,
              newStatus: parsed.status,
              changedById: admin.id,
              changedByEmailSnapshot: admin.email,
              note: parsed.internalNotes
            }
          }
        }
      });
    });
  } catch (error) {
    return actionErrorResult(error, { context: "updateEnquiryStatus", values });
  }
  revalidatePath("/admin/enquiries");
  revalidatePath(`/admin/enquiries/${parsed.id}`);
  return successResult("Enquiry status and notes saved.");
}

async function slugInUse(
  model: "project" | "service" | "printProduct" | "category" | "tag",
  slug: string,
  currentId?: string
) {
  const where = { slug };
  const existing =
    model === "project"
      ? await prisma.project.findUnique({ where, select: { id: true } })
      : model === "service"
        ? await prisma.service.findUnique({ where, select: { id: true } })
        : model === "printProduct"
          ? await prisma.printProduct.findUnique({ where, select: { id: true } })
          : model === "category"
            ? await prisma.category.findUnique({ where, select: { id: true } })
            : await prisma.tag.findUnique({ where, select: { id: true } });
  return Boolean(existing && existing.id !== currentId);
}

async function recordSlugRedirect(
  model: "project" | "service" | "printProduct",
  id: string,
  newSlug: string,
  status: ContentStatus
) {
  if (status !== ContentStatus.PUBLISHED) return;
  const existing =
    model === "project"
      ? await prisma.project.findUnique({ where: { id }, select: { slug: true } })
      : model === "service"
        ? await prisma.service.findUnique({ where: { id }, select: { slug: true } })
        : await prisma.printProduct.findUnique({ where: { id }, select: { slug: true } });
  if (!existing || existing.slug === newSlug) return;
  await prisma.slugRedirect.upsert({
    where: { entityType_oldSlug: { entityType: model, oldSlug: existing.slug } },
    update: { newSlug, entityId: id },
    create: { entityType: model, entityId: id, oldSlug: existing.slug, newSlug }
  });
}

async function syncMediaUsage(
  entityType: string,
  entityId: string,
  refs: Array<[string, string | undefined | null]>
) {
  await prisma.mediaUsage.deleteMany({ where: { entityType, entityId } });
  for (const [field, url] of refs) {
    if (!url) continue;
    const media = await prisma.mediaAsset.findUnique({ where: { url } });
    if (!media) continue;
    await prisma.mediaUsage.upsert({
      where: {
        mediaId_entityType_entityId_field: { mediaId: media.id, entityType, entityId, field }
      },
      update: {},
      create: { mediaId: media.id, entityType, entityId, field }
    });
  }
}
