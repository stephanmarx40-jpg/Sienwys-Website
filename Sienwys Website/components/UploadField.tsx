"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { FieldError, fieldErrorId } from "@/components/FormFeedback";

type UploadFieldProps = {
  label: string;
  name: string;
  defaultValue?: string;
  multiple?: boolean;
  help?: string;
  required?: boolean;
  errors?: string[];
};

export function UploadField({
  label,
  name,
  defaultValue = "",
  multiple = false,
  help,
  required = false,
  errors
}: UploadFieldProps) {
  const [value, setValue] = useState(defaultValue);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    setError("");
    const urls: string[] = [];
    for (const file of Array.from(files)) {
      if (!["image/jpeg", "image/png", "image/webp", "application/pdf"].includes(file.type)) {
        setError("Only JPG, PNG, WebP and PDF files are allowed.");
        continue;
      }
      if (file.size > 8 * 1024 * 1024) {
        setError("Files must be 8MB or smaller.");
        continue;
      }
      const data = new FormData();
      data.append("file", file);
      const response = await fetch("/api/upload", { method: "POST", body: data });
      if (!response.ok) {
        setError("Upload failed.");
        continue;
      }
      const saved = (await response.json()) as { url: string };
      urls.push(saved.url);
    }
    setValue((current) => {
      const next = multiple ? [...current.split(/\r?\n/).filter(Boolean), ...urls].join("\n") : urls[0] || current;
      return next;
    });
    setBusy(false);
  }

  const firstImage = value
    .split(/\r?\n/)
    .find(
      (url) =>
        (url.startsWith("/") || /^https?:\/\//i.test(url)) && /\.(png|jpe?g|webp)(\?.*)?$/i.test(url)
    );

  return (
    <label className="grid gap-2 font-bold">
      <span>{label}</span>
      <div
        className="rounded border-2 border-dashed border-black/20 bg-black/[0.03] p-4"
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault();
          upload(event.dataTransfer.files);
        }}
      >
        {firstImage ? (
          <div className="relative mb-3 h-36 overflow-hidden rounded bg-black/10">
            <Image src={firstImage} alt="" fill className="object-cover" />
          </div>
        ) : null}
        <div className="flex flex-wrap items-center gap-3">
          <button className="rounded bg-black px-3 py-2 text-sm font-bold text-white" type="button" onClick={() => inputRef.current?.click()}>
            {busy ? "Uploading..." : "Upload"}
          </button>
          <span className="text-xs text-black/55">{help ?? "Drop files here or choose from your computer."}</span>
        </div>
        <input ref={inputRef} hidden type="file" multiple={multiple} accept=".jpg,.jpeg,.png,.webp,.pdf" onChange={(event) => upload(event.target.files)} />
      </div>
      <textarea
        className="form-field !bg-black/5 !text-black"
        name={name}
        rows={multiple ? 4 : 2}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        required={required}
        aria-invalid={Boolean(errors?.length)}
        aria-describedby={errors?.length ? fieldErrorId(name) : undefined}
      />
      {error ? <span className="text-sm text-red-700" role="alert">{error}</span> : null}
      <FieldError name={name} errors={errors} />
    </label>
  );
}
