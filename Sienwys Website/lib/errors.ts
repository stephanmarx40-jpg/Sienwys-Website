export class AuthenticationRequiredError extends Error {}
export class ForbiddenError extends Error {}
export class FileTooLargeError extends Error {}
export class UnsupportedMediaError extends Error {}
export class InvalidFileSignatureError extends Error {}
export class UploadQuotaError extends Error {}
export class NotFoundError extends Error {}

export function errorStatus(error: unknown) {
  if (error instanceof AuthenticationRequiredError) return 401;
  if (error instanceof ForbiddenError) return 403;
  if (error instanceof FileTooLargeError) return 413;
  if (error instanceof UnsupportedMediaError) return 415;
  if (error instanceof InvalidFileSignatureError) return 400;
  if (error instanceof UploadQuotaError) return 429;
  if (error instanceof NotFoundError) return 404;
  return 500;
}

export function publicErrorMessage(error: unknown) {
  if (error instanceof Error && errorStatus(error) !== 500) return error.message;
  return "Unexpected server error.";
}
