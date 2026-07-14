"use client";

import { useMemo, useState } from "react";
import { useFormState } from "react-dom";
import {
  ActionFeedback,
  FieldError,
  SubmitButton,
  fieldErrorId
} from "@/components/FormFeedback";
import { UploadField } from "@/components/UploadField";
import { initialActionResult, type FormAction } from "@/lib/action-result";

type Option = { id: string; name?: string; title?: string; slug?: string };
type Errors = Record<string, string[]> | undefined;

function slugify(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

function TextInput({
  label,
  name,
  value,
  required = true,
  type = "text",
  errors
}: {
  label: string;
  name: string;
  value?: string;
  required?: boolean;
  type?: string;
  errors?: string[];
}) {
  return (
    <label className="grid gap-2 font-bold">
      {label}
      <input
        className="form-field !bg-black/5 !text-black"
        type={type}
        name={name}
        defaultValue={value ?? ""}
        required={required}
        aria-invalid={Boolean(errors?.length)}
        aria-describedby={errors?.length ? fieldErrorId(name) : undefined}
      />
      <FieldError name={name} errors={errors} />
    </label>
  );
}

function TextArea({
  label,
  name,
  value,
  rows = 4,
  required = true,
  help,
  errors
}: {
  label: string;
  name: string;
  value?: string;
  rows?: number;
  required?: boolean;
  help?: string;
  errors?: string[];
}) {
  return (
    <label className="grid gap-2 font-bold">
      {label}
      <textarea
        className="form-field !bg-black/5 !text-black"
        name={name}
        rows={rows}
        defaultValue={value ?? ""}
        required={required}
        aria-invalid={Boolean(errors?.length)}
        aria-describedby={errors?.length ? fieldErrorId(name) : undefined}
      />
      {help ? <span className="text-xs text-black/55">{help}</span> : null}
      <FieldError name={name} errors={errors} />
    </label>
  );
}

function SlugFields({ item, errors }: { item?: any; errors: Errors }) {
  const [title, setTitle] = useState(item?.title ?? item?.name ?? "");
  const [slug, setSlug] = useState(item?.slug ?? slugify(title));
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <label className="grid gap-2 font-bold">
        Title / name
        <input
          className="form-field !bg-black/5 !text-black"
          name="title"
          value={title}
          onChange={(event) => {
            setTitle(event.target.value);
            if (!item?.slug) setSlug(slugify(event.target.value));
          }}
          required
          aria-invalid={Boolean(errors?.title?.length)}
          aria-describedby={errors?.title?.length ? fieldErrorId("title") : undefined}
        />
        <FieldError name="title" errors={errors?.title} />
      </label>
      <label className="grid gap-2 font-bold">
        Slug
        <input
          className="form-field !bg-black/5 !text-black"
          name="slug"
          value={slug}
          onChange={(event) => setSlug(slugify(event.target.value))}
          required
          aria-invalid={Boolean(errors?.slug?.length)}
          aria-describedby={errors?.slug?.length ? fieldErrorId("slug") : undefined}
        />
        <FieldError name="slug" errors={errors?.slug} />
      </label>
    </div>
  );
}

function StatusFields({ item, errors }: { item?: any; errors: Errors }) {
  return (
    <div className="grid gap-4 rounded bg-black/[0.03] p-4 md:grid-cols-3">
      <label className="grid gap-2 font-bold">
        Status
        <select
          className="form-field !bg-black/5 !text-black"
          name="status"
          defaultValue={item?.status ?? "DRAFT"}
          aria-invalid={Boolean(errors?.status?.length)}
          aria-describedby={errors?.status?.length ? fieldErrorId("status") : undefined}
        >
          <option value="DRAFT">Draft</option>
          <option value="PUBLISHED">Published</option>
        </select>
        <FieldError name="status" errors={errors?.status} />
      </label>
      <label className="mt-8 flex items-center gap-2 font-bold">
        <input type="checkbox" name="featured" defaultChecked={item?.featured} /> Featured
      </label>
    </div>
  );
}

function SeoFields({ item, errors }: { item?: any; errors: Errors }) {
  return (
    <fieldset className="grid gap-4 rounded border border-black/10 p-4">
      <legend className="px-2 text-sm font-black uppercase tracking-wide">SEO</legend>
      <TextInput label="Meta title" name="metaTitle" value={item?.metaTitle} required={false} errors={errors?.metaTitle} />
      <TextArea label="Meta description" name="metaDescription" value={item?.metaDescription} rows={3} required={false} errors={errors?.metaDescription} />
      <UploadField label="Open Graph image" name="ogImage" defaultValue={item?.ogImage ?? ""} errors={errors?.ogImage} />
    </fieldset>
  );
}

function MultiSelect({
  label,
  name,
  options,
  selected = []
}: {
  label: string;
  name: string;
  options: Option[];
  selected?: Option[];
}) {
  const selectedIds = useMemo(() => new Set(selected.map((item) => item.id)), [selected]);
  return (
    <fieldset className="grid gap-2 rounded border border-black/10 p-4">
      <legend className="px-2 text-sm font-black">{label}</legend>
      <div className="grid gap-2 md:grid-cols-2">
        {options.map((option) => (
          <label className="flex items-center gap-2 text-sm" key={option.id}>
            <input type="checkbox" name={name} value={option.id} defaultChecked={selectedIds.has(option.id)} />
            {option.name ?? option.title}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function ProjectForm({
  action,
  item,
  categories,
  tags,
  services
}: {
  action: FormAction;
  item?: any;
  categories: Option[];
  tags: Option[];
  services: Option[];
}) {
  const [state, formAction] = useFormState(action, initialActionResult);
  const errors = state.fieldErrors;
  return (
    <form action={formAction} className="grid gap-5 rounded-lg bg-white p-5 shadow-sm" noValidate>
      <ActionFeedback result={state} />
      {item?.id ? <input type="hidden" name="id" value={item.id} /> : null}
      <SlugFields item={item} errors={errors} />
      <div className="grid gap-4 md:grid-cols-3">
        <TextInput label="Client" name="clientName" value={item?.clientName} errors={errors?.clientName} />
        <TextInput label="Industry" name="industry" value={item?.industry} errors={errors?.industry} />
        <TextInput label="Location" name="location" value={item?.location} errors={errors?.location} />
      </div>
      <TextInput label="Project date" name="projectDate" type="date" value={item?.projectDate ? new Date(item.projectDate).toISOString().slice(0, 10) : ""} errors={errors?.projectDate} />
      <TextArea label="Summary" name="summary" value={item?.summary} rows={3} errors={errors?.summary} />
      <TextArea label="Full description" name="description" value={item?.description} rows={7} errors={errors?.description} />
      <TextArea label="Challenge" name="challenges" value={item?.challenges} errors={errors?.challenges} />
      <TextArea label="Creative approach" name="approach" value={item?.approach} errors={errors?.approach} />
      <TextArea label="Results" name="results" value={item?.results} errors={errors?.results} />
      <TextArea label="Behind-the-scenes text" name="behindScenes" value={item?.behindScenes} required={false} errors={errors?.behindScenes} />
      <UploadField label="Cover image" name="coverImage" defaultValue={item?.coverImage ?? ""} required errors={errors?.coverImage} />
      <UploadField label="Gallery images" name="galleryImages" multiple defaultValue={item?.images?.map((image: any) => image.url).join("\n") ?? ""} help="One URL per line. Reorder lines to reorder gallery images." errors={errors?.galleryImages} />
      <TextArea label="Gallery alt text" name="galleryAlt" value="" rows={2} required={false} errors={errors?.galleryAlt} />
      <TextArea label="Videos" name="videos" value={item?.videos?.map((video: any) => `${video.title}|${video.provider}|${video.url}|${video.thumbnail ?? ""}`).join("\n") ?? ""} help="One per line: Title | Provider | URL | Thumbnail URL" required={false} errors={errors?.videos} />
      <MultiSelect label="Categories" name="categoryIds" options={categories} selected={item?.categories ?? []} />
      <MultiSelect label="Tags" name="tagIds" options={tags} selected={item?.tags ?? []} />
      <MultiSelect label="Related services" name="serviceIds" options={services} selected={item?.services ?? []} />
      <StatusFields item={item} errors={errors} />
      <SeoFields item={item} errors={errors} />
      <SubmitButton idleLabel="Save project" pendingLabel="Saving project..." />
    </form>
  );
}

export function ServiceForm({ action, item, projects }: { action: FormAction; item?: any; projects: Option[] }) {
  const [state, formAction] = useFormState(action, initialActionResult);
  const errors = state.fieldErrors;
  return (
    <form action={formAction} className="grid gap-5 rounded-lg bg-white p-5 shadow-sm" noValidate>
      <ActionFeedback result={state} />
      {item?.id ? <input type="hidden" name="id" value={item.id} /> : null}
      <SlugFields item={item} errors={errors} />
      <TextArea label="Summary" name="summary" value={item?.summary} rows={3} errors={errors?.summary} />
      <TextArea label="Full description" name="description" value={item?.description} rows={7} errors={errors?.description} />
      <UploadField label="Hero image" name="heroImage" defaultValue={item?.heroImage ?? ""} required errors={errors?.heroImage} />
      <UploadField label="Gallery images" name="galleryImages" multiple defaultValue={item?.images?.map((image: any) => image.url).join("\n") ?? ""} errors={errors?.galleryImages} />
      <TextInput label="Video URL" name="videoUrl" value={item?.videoUrl ?? ""} required={false} errors={errors?.videoUrl} />
      <TextArea label="Benefits" name="benefits" value={item?.benefits?.join("\n") ?? ""} help="One benefit per line. Reorder lines to reorder benefits." errors={errors?.benefits} />
      <TextArea label="Process steps" name="process" value={item?.process?.join("\n") ?? ""} help="One step per line. Reorder lines to reorder process steps." errors={errors?.process} />
      <MultiSelect label="Related projects" name="projectIds" options={projects} selected={item?.relatedProjects ?? []} />
      <StatusFields item={item} errors={errors} />
      <SeoFields item={item} errors={errors} />
      <SubmitButton idleLabel="Save service" pendingLabel="Saving service..." />
    </form>
  );
}

export function PrintForm({ action, item }: { action: FormAction; item?: any }) {
  const [state, formAction] = useFormState(action, initialActionResult);
  const errors = state.fieldErrors;
  return (
    <form action={formAction} className="grid gap-5 rounded-lg bg-white p-5 shadow-sm" noValidate>
      <ActionFeedback result={state} />
      {item?.id ? <input type="hidden" name="id" value={item.id} /> : null}
      <SlugFields item={item} errors={errors} />
      <TextArea label="Description" name="description" value={item?.description} rows={6} errors={errors?.description} />
      <UploadField label="Preview image" name="previewImage" defaultValue={item?.previewImage ?? ""} required errors={errors?.previewImage} />
      <UploadField label="Additional images" name="images" multiple defaultValue={item?.images?.map((image: any) => image.url).join("\n") ?? ""} errors={errors?.images} />
      <div className="grid gap-4 md:grid-cols-3">
        <TextInput label="Category" name="category" value={item?.category} errors={errors?.category} />
        <TextInput label="Orientation" name="orientation" value={item?.orientation} errors={errors?.orientation} />
        <TextInput label="Location photographed" name="location" value={item?.location} required={false} errors={errors?.location} />
      </div>
      <TextInput label="Print types" name="printType" value={item?.printType} errors={errors?.printType} />
      <TextArea label="Frame options" name="frameOptions" value={item?.frameOptions?.join("\n") ?? ""} required={false} errors={errors?.frameOptions} />
      <TextArea label="Canvas options" name="canvasOptions" value={item?.canvasOptions?.join("\n") ?? ""} required={false} errors={errors?.canvasOptions} />
      <TextArea label="Acrylic options" name="acrylicOptions" value={item?.acrylicOptions?.join("\n") ?? ""} required={false} errors={errors?.acrylicOptions} />
      <TextArea label="Sizes and prices" name="sizes" value={item?.sizes?.map((size: any) => `${size.label}|${size.price ?? ""}`).join("\n") ?? ""} help="One per line: Size label | Price" errors={errors?.sizes} />
      <div className="grid gap-4 md:grid-cols-3">
        <TextInput label="Starting price" name="startingPrice" value={item?.startingPrice ? String(item.startingPrice) : ""} required={false} errors={errors?.startingPrice} />
        <TextInput label="Availability" name="availability" value={item?.availability} errors={errors?.availability} />
        <label className="mt-8 flex items-center gap-2 font-bold"><input type="checkbox" name="priceOnRequest" defaultChecked={item?.priceOnRequest} /> Price on request</label>
      </div>
      <StatusFields item={item} errors={errors} />
      <SeoFields item={item} errors={errors} />
      <SubmitButton idleLabel="Save print" pendingLabel="Saving print..." />
    </form>
  );
}
