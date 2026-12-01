"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { Plus, X } from "lucide-react";

const MAX_FILES = 5;
const MAX_SIZE = 5 * 1024 * 1024; // 5 MB, same as the storage bucket limit
const ALLOWED = ["image/jpeg", "image/png", "image/webp", "application/pdf"];

type FileUploaderProps = {
  files: File[];
  onChange: (files: File[]) => void;
};

export default function FileUploader({ files, onChange }: FileUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");

  function handleSelect(e: ChangeEvent<HTMLInputElement>) {
    const picked = Array.from(e.target.files ?? []);
    e.target.value = ""; // lets the user pick the same file again

    const next = [...files];
    let message = "";

    for (const file of picked) {
      if (!ALLOWED.includes(file.type)) {
        message = "الملفات المسموحة: صور (JPG, PNG, WEBP) أو PDF";
        continue;
      }
      if (file.size > MAX_SIZE) {
        message = "حجم الملف يجب ألا يزيد عن 5 ميجابايت";
        continue;
      }
      if (next.length >= MAX_FILES) {
        message = `الحد الأقصى ${MAX_FILES} ملفات`;
        break;
      }
      next.push(file);
    }

    setError(message);
    onChange(next);
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="rounded-lg border border-solid border-[#D1DBE1] bg-background-light-gray p-2">
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={ALLOWED.join(",")}
          onChange={handleSelect}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="flex cursor-pointer items-center gap-2 rounded-lg border border-solid border-secondary-teal bg-white px-4 py-2 text-sm text-secondary-teal"
        >
          <Plus className="size-4" aria-hidden="true" />
          تحميل الملفات
        </button>
      </div>

      {files.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {files.map((file, index) => (
            <li
              key={`${file.name}-${index}`}
              className="flex items-center gap-1 rounded-md border border-solid border-[#D1DBE1] px-2 py-1 text-xs text-text-gray"
            >
              <span dir="ltr" className="max-w-32 truncate">
                {file.name}
              </span>
              <button
                type="button"
                aria-label={`حذف ${file.name}`}
                onClick={() => onChange(files.filter((_, i) => i !== index))}
                className="cursor-pointer"
              >
                <X className="size-3" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {error && (
        <p role="alert" className="text-sm text-red-500">
          {error}
        </p>
      )}
    </div>
  );
}
