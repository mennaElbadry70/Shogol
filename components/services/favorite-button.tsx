"use client";

import { useState, useTransition } from "react";
import { Heart } from "lucide-react";
import { setFavorite } from "@/app/(main)/services/actions";

type Props = { adId: number; initial: boolean; withLabel?: boolean };

export default function FavoriteButton({ adId, initial, withLabel }: Props) {
  const [favorite, setOn] = useState(initial);
  const [failed, setFailed] = useState(false);
  const [pending, startTransition] = useTransition();

  function toggle() {
    const next = !favorite;
    setOn(next);
    setFailed(false);
    startTransition(async () => {
      const res = await setFavorite(adId, next);
      if (res.login) {
        window.location.assign(`/login?next=${encodeURIComponent(`/services/${adId}`)}`);
      } else if (res.error) {
        setOn(!next);
        setFailed(true);
      }
    });
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={pending}
      aria-pressed={favorite}
      aria-label={withLabel ? undefined : "مفضلة"}
      title={failed ? "تعذر حفظ المفضلة" : "مفضلة"}
      className={`flex cursor-pointer items-center gap-2 rounded-lg border text-xs ${withLabel ? "px-5 py-2.5" : "p-1.5"} ${
        favorite || failed ? "border-red-300 bg-red-50 text-red-500" : "border-secondary-teal text-secondary-teal"
      }`}
    >
      <Heart className={`size-4 ${favorite ? "fill-current" : ""}`} aria-hidden="true" />
      {withLabel && (failed ? "تعذر الحفظ" : "مفضلة")}
    </button>
  );
}
