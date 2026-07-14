import assert from "node:assert/strict";
import { slugify } from "../lib/slug";
import { actionErrorResult } from "../lib/action-errors";
import { submittedValues, validationResult } from "../lib/action-result";
import { errorStatus, FileTooLargeError, ForbiddenError, InvalidFileSignatureError } from "../lib/errors";
import { isOldEnough } from "../scripts/media-cleanup";
import { detectVideoProvider, parseVideoId, thumbnailForVideo } from "../lib/video";
import {
  categorySchema,
  loginSchema,
  optionalPublicUrlOrPathSchema,
  projectSchema,
  quoteSchema,
  serviceSchema
} from "../lib/validation";

const validProject = {
  title: "Project",
  slug: "project",
  clientName: "Client",
  industry: "Mining",
  location: "Limpopo",
  projectDate: "2026-01-01",
  summary: "A detailed enough project summary for validation.",
  description: "A detailed enough project description that explains the work and deliverables.",
  challenges: "Access and timing.",
  approach: "Planned production.",
  results: "Delivered usable assets.",
  coverImage: "/images/industrial-hero.png",
  status: "DRAFT" as const
};

assert.equal(slugify("  Mining & Industrial Film  "), "mining-industrial-film");
assert.equal(slugify("Sienwys -- Test"), "sienwys-test");

assert.equal(loginSchema.safeParse({ email: "admin@sienwys.co.za", password: "ChangeMe123!" }).success, true);
assert.equal(loginSchema.safeParse({ email: "bad", password: "short" }).success, false);

assert.equal(categorySchema.safeParse({ name: "Mining", slug: "Mining Work", visible: "on" }).data?.slug, "mining-work");

assert.equal(optionalPublicUrlOrPathSchema.safeParse("").success, true);
assert.equal(optionalPublicUrlOrPathSchema.safeParse("").data, undefined);
assert.equal(optionalPublicUrlOrPathSchema.safeParse("   ").success, true);
assert.equal(optionalPublicUrlOrPathSchema.safeParse("   ").data, undefined);
assert.equal(optionalPublicUrlOrPathSchema.safeParse("/images/example.jpg").success, true);
assert.equal(optionalPublicUrlOrPathSchema.safeParse("https://example.com/image.jpg").success, true);
assert.equal(optionalPublicUrlOrPathSchema.safeParse("http://example.com/image.jpg").success, true);
assert.equal(optionalPublicUrlOrPathSchema.safeParse("C:\\Users\\User\\Pictures\\image.jpg").success, false);
assert.equal(optionalPublicUrlOrPathSchema.safeParse("N/A").success, false);
assert.equal(optionalPublicUrlOrPathSchema.safeParse("none").success, false);
assert.equal(optionalPublicUrlOrPathSchema.safeParse("-").success, false);

assert.equal(
  serviceSchema.safeParse({
    title: "Mining Videography",
    slug: "mining-videography",
    summary: "A complete service summary for mining videography.",
    description: "A complete long service description for mining videography and industrial production.",
    heroImage: "/images/industrial-hero.png",
    benefits: "Safe planning",
    process: "Brief",
    status: "PUBLISHED"
  }).success,
  true
);

assert.equal(
  projectSchema.safeParse({ ...validProject, ogImage: "" }).success,
  true
);

assert.equal(projectSchema.safeParse({ ...validProject, ogImage: "   " }).success, true);
assert.equal(projectSchema.safeParse({ ...validProject, ogImage: "/images/example.jpg" }).success, true);
assert.equal(projectSchema.safeParse({ ...validProject, ogImage: "https://example.com/image.jpg" }).success, true);
assert.equal(projectSchema.safeParse({ ...validProject, ogImage: "C:\\Users\\User\\Pictures\\image.jpg" }).success, false);

const shortProject = projectSchema.safeParse({
  ...validProject,
  summary: "short",
  description: "too short",
  challenges: "short",
  approach: "short",
  results: "short",
  ogImage: ""
});
assert.equal(shortProject.success, false);
if (shortProject.success) throw new Error("Expected short project input to fail validation.");
const shortErrors = shortProject.error.flatten().fieldErrors;
assert.ok(shortErrors.summary?.length);
assert.ok(shortErrors.description?.length);
assert.ok(shortErrors.challenges?.length);
assert.ok(shortErrors.approach?.length);
assert.ok(shortErrors.results?.length);
assert.equal(shortErrors.ogImage, undefined);

const invalidForm = new FormData();
invalidForm.set("summary", "short");
invalidForm.set("description", "The submitted description remains available to the form.");
invalidForm.set("$ACTION_KEY", "internal-action-metadata");
const invalidResult = validationResult(shortProject.error, submittedValues(invalidForm));
assert.equal(invalidResult.success, false);
assert.equal(invalidResult.formError, "Please correct the highlighted fields.");
assert.ok(invalidResult.fieldErrors?.summary?.length);
assert.equal(invalidResult.values?.summary, "short");
assert.equal(invalidResult.values?.description, "The submitted description remains available to the form.");
assert.equal(invalidResult.values?.$ACTION_KEY, undefined);

const duplicateSlugResult = actionErrorResult(
  { code: "P2002", meta: { target: ["slug"] } },
  { context: "test.duplicateProjectSlug", uniqueField: "slug" }
);
assert.equal(duplicateSlugResult.success, false);
assert.deepEqual(duplicateSlugResult.fieldErrors?.slug, ["This slug is already in use."]);

const unavailableResult = actionErrorResult(
  { code: "P1001" },
  { context: "test.databaseUnavailable" }
);
assert.equal(unavailableResult.success, false);
assert.equal(unavailableResult.formError, "The database is currently unavailable. Please try again.");

assert.equal(
  quoteSchema.safeParse({
    fullName: "Test User",
    email: "test@example.com",
    requiredService: "Quote",
    description: "A sufficiently detailed quote request message.",
    enquiryType: "QUOTE",
    consent: "on"
  }).success,
  true
);

assert.equal(errorStatus(new FileTooLargeError("too large")), 413);
assert.equal(errorStatus(new ForbiddenError("forbidden")), 403);
assert.equal(errorStatus(new InvalidFileSignatureError("bad file")), 400);

assert.equal(detectVideoProvider("https://youtu.be/abc123"), "YouTube");
assert.equal(parseVideoId("https://www.youtube.com/watch?v=abc123"), "abc123");
assert.equal(detectVideoProvider("https://vimeo.com/123456"), "Vimeo");
assert.equal(parseVideoId("https://vimeo.com/123456"), "123456");
assert.equal(thumbnailForVideo("https://youtu.be/abc123"), "https://img.youtube.com/vi/abc123/hqdefault.jpg");

assert.equal(isOldEnough(new Date("2026-01-01"), 7, new Date("2026-01-10")), true);
assert.equal(isOldEnough(new Date("2026-01-08"), 7, new Date("2026-01-10")), false);

console.log("Unit tests passed");
