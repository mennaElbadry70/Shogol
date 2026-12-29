"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, FileText } from "lucide-react";

const isImage = (url: string) => /\.(jpe?g|png|webp|gif|avif)($|\?)/i.test(url) || url.includes("picsum.photos");

export default function ServiceSlider({ files, title }: { files: string[]; title: string }) {
  const images = files.filter(isImage);
  const others = files.filter((u) => !isImage(u));
  const [index, setIndex] = useState(0);
  const at = (i: number) => (i + images.length) % images.length;
  const arrow = "absolute top-1/2 flex size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white text-supporting-blue shadow";

  return (
    <div className="flex flex-col gap-3">
      {images.length > 0 && (
        <div className="flex items-center justify-center gap-3" aria-roledescription="carousel">
          {/* faded neighbours, as in the design (first = right side in RTL) */}
          {images.length > 1 && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={images[at(index - 1)]} alt="" className="hidden h-48 w-24 rounded-md object-cover opacity-50 sm:block" />
          )}
          <div className="relative min-w-0 flex-1">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={images[index]} alt={`${title} (${index + 1} من ${images.length})`} className="aspect-16/10 w-full rounded-md bg-gray-100 object-contain" />
            {images.length > 1 && (
              <>
                <button type="button" onClick={() => setIndex(at(index - 1))} aria-label="الصورة السابقة" className={`${arrow} right-2`}>
                  <ChevronRight className="size-5" aria-hidden="true" />
                </button>
                <button type="button" onClick={() => setIndex(at(index + 1))} aria-label="الصورة التالية" className={`${arrow} left-2`}>
                  <ChevronLeft className="size-5" aria-hidden="true" />
                </button>
              </>
            )}
          </div>
          {images.length > 1 && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={images[at(index + 1)]} alt="" className="hidden h-48 w-24 rounded-md object-cover opacity-50 sm:block" />
          )}
        </div>
      )}

      {others.map((url) => (
        <a key={url} href={url} target="_blank" rel="noreferrer" className="flex w-fit items-center gap-2 text-xs text-secondary-teal">
          <FileText className="size-4" aria-hidden="true" />
          <bdi>{decodeURIComponent(url.split("/").pop()!.split("?")[0])}</bdi>
        </a>
      ))}
    </div>
  );
}
