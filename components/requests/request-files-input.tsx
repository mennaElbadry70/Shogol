"use client";

import { useRef, useState, type DragEvent } from "react";
import { Plus, X } from "lucide-react";

const MAX_FILES = 5;
const MAX_SIZE = 25 * 1024 * 1024; // same limit as the "request-files" bucket
const EXTENSIONS = ["jpg", "jpeg", "png", "webp", "pdf", "doc", "docx", "xls", "xlsx", "zip"];

type Props = { files: File[]; onChange: (files: File[]) => void; hint?: string };

// drag & drop box + "upload files" button + teal chips, like the XD frame
export default function RequestFilesInput({
  files,
  onChange,
  hint = "اسحب وافلت اي صور او مستندات قد تكون مفيدة في شرح موجزك هنا (الحد الاقصى لحجم الملف 25 ميجابايت)",
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);

  function add(picked: FileList | null) {
    const next = [...files];
    let message = "";
    for (const file of Array.from(picked ?? [])) {
      const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
      if (!EXTENSIONS.includes(ext)) message = "الملفات المسموحة: صور، PDF، Word، Excel أو ZIP";
      else if (file.size > MAX_SIZE) message = "الحد الأقصى لحجم الملف 25 ميجابايت";
      else if (next.length >= MAX_FILES) message = `الحد الأقصى ${MAX_FILES} ملفات`;
      else next.push(file);
    }
    setError(message);
    onChange(next);
  }

  function handleDrop(e: DragEvent) {
    e.preventDefault(); // otherwise the browser opens the file
    setDragging(false);
    add(e.dataTransfer.files);
  }

  return (
    <div className="flex flex-col gap-2">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3 ${
          dragging ? "border-secondary-teal bg-secondary-teal/5" : "border-gray-100"
        }`}
      >
        <p className="text-xs text-text-gray">
          {hint}
        </p>
        <input
          ref={inputRef}
          type="file"
          multiple
          hidden
          accept={EXTENSIONS.map((e) => `.${e}`).join(",")}
          onChange={(e) => {
            add(e.target.files);
            e.target.value = ""; // lets the user pick the same file again
          }}
        />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="ms-auto flex cursor-pointer items-center gap-2 rounded-lg border border-gray-400 px-4 py-2 text-sm text-text-gray hover:border-secondary-teal hover:text-secondary-teal"
        >
          <Plus className="size-4" aria-hidden="true" />
          تحميل الملفات
        </button>
      </div>

      {files.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {files.map((file, index) => (
            <li key={`${file.name}-${index}`} className="flex items-center gap-2 rounded-md bg-secondary-teal px-3 py-1.5 text-sm text-white">
              <bdi className="max-w-56 truncate">{file.name}</bdi>
              <button
                type="button"
                aria-label={`حذف ${file.name}`}
                onClick={() => onChange(files.filter((_, i) => i !== index))}
                className="cursor-pointer"
              >
                <X className="size-3.5" aria-hidden="true" />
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
