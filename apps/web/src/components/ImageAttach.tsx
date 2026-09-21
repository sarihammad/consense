"use client";

import { useRef, useState } from "react";
import { upload } from "@vercel/blob/client";
import Link from "next/link";
import {
  ALLOWED_IMAGE_MIME_TYPES,
  MAX_IMAGES_PER_QUESTION,
  MAX_IMAGE_BYTES,
  tierAllowsImages,
  type Tier,
} from "@consense/core";

interface Attachment {
  id: string;
  /** Local object URL — cheap, instant preview; never sent anywhere. */
  previewUrl: string;
  /** Blob URL once uploaded; undefined while the upload is still in flight. */
  url?: string;
  uploading: boolean;
  error?: string;
}

/**
 * Attach up to a few images to a question — Pro-only (vision calls cost more
 * per request across every provider). Uploads go straight from the browser
 * to Blob storage (handleUploadUrl), never through this app's own server, so
 * a multi-MB photo doesn't hit a serverless function's body limit. The store
 * is private, so previews use a local object URL rather than the remote
 * blob URL — the browser has no way to authenticate a plain <img> request
 * against a private blob anyway.
 */
export function ImageAttach({
  onChange,
  tier,
  disabled,
}: {
  onChange: (urls: string[]) => void;
  tier: Tier;
  disabled?: boolean;
}) {
  const [items, setItems] = useState<Attachment[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const allowed = tierAllowsImages(tier);

  // Every state transition goes through this so onChange always reflects the
  // latest React state, never a stale snapshot from when an upload started —
  // parallel uploads finish in any order, so patching by id off a functional
  // update (rather than a captured array) is what keeps them from clobbering
  // each other's completed state.
  const patch = (id: string, fields: Partial<Attachment> | null) => {
    setItems((prev) => {
      const next = fields === null ? prev.filter((a) => a.id !== id) : prev.map((a) => (a.id === id ? { ...a, ...fields } : a));
      onChange(next.filter((a) => a.url).map((a) => a.url!));
      return next;
    });
  };

  const addFiles = (files: FileList | null) => {
    if (!files || !allowed) return;
    const room = MAX_IMAGES_PER_QUESTION - items.length;
    const picked = Array.from(files).slice(0, Math.max(0, room));

    for (const file of picked) {
      const id = crypto.randomUUID();
      setItems((prev) => [...prev, { id, previewUrl: URL.createObjectURL(file), uploading: true }]);

      if (!ALLOWED_IMAGE_MIME_TYPES.includes(file.type)) {
        patch(id, { uploading: false, error: "Unsupported file type" });
        continue;
      }
      if (file.size > MAX_IMAGE_BYTES) {
        patch(id, { uploading: false, error: "Too large (max 5MB)" });
        continue;
      }

      upload(file.name, file, { access: "private", handleUploadUrl: "/api/blob/upload" })
        .then((blob) => patch(id, { uploading: false, url: blob.url }))
        .catch(() => patch(id, { uploading: false, error: "Upload failed" }));
    }
  };

  const remove = (a: Attachment) => {
    URL.revokeObjectURL(a.previewUrl);
    patch(a.id, null);
  };

  if (!allowed) {
    return (
      <Link
        href="/pricing"
        className="text-xs text-slate-500 dark:text-slate-500 transition-colors hover:text-slate-700 dark:hover:text-slate-300"
      >
        Attach images · a Pro feature →
      </Link>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {items.map((a) => (
        <div key={a.id} className="group relative h-12 w-12 shrink-0">
          <img
            src={a.previewUrl}
            alt=""
            className={`h-12 w-12 rounded-lg border object-cover ${
              a.error ? "border-rose-500/50" : "border-ink-line"
            } ${a.uploading ? "opacity-50" : ""}`}
          />
          {a.uploading && (
            <span className="absolute inset-0 flex items-center justify-center text-[10px] text-slate-600 dark:text-slate-400">
              …
            </span>
          )}
          <button
            type="button"
            onClick={() => remove(a)}
            title={a.error ?? "Remove"}
            className="absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-ink-soft text-[10px] text-slate-600 dark:text-slate-400 ring-1 ring-ink-line hover:text-slate-800 dark:hover:text-slate-200"
          >
            ✕
          </button>
        </div>
      ))}
      {items.length < MAX_IMAGES_PER_QUESTION && (
        <button
          type="button"
          disabled={disabled}
          onClick={() => inputRef.current?.click()}
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-dashed border-ink-line text-slate-500 dark:text-slate-500 transition-colors hover:border-slate-400 dark:hover:border-slate-600 hover:text-slate-700 dark:hover:text-slate-300 disabled:opacity-50"
          title="Attach an image"
        >
          <span className="text-lg leading-none">+</span>
        </button>
      )}
      <input
        ref={inputRef}
        type="file"
        accept={ALLOWED_IMAGE_MIME_TYPES.join(",")}
        multiple
        hidden
        onChange={(e) => {
          addFiles(e.target.files);
          e.target.value = "";
        }}
      />
    </div>
  );
}
