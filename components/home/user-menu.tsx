"use client";

import { useEffect, useRef, useState } from "react";
import { LogOut, User } from "lucide-react";

type UserMenuProps = {
  onLogout: () => void | Promise<void>;
};

// round avatar button that opens a small dropdown (only "log out" for now)
export default function UserMenu({ onLogout }: UserMenuProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // close on outside click and on Escape
  useEffect(() => {
    if (!open) return;

    function handlePointerDown(e: PointerEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label="قائمة الحساب"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls="user-menu"
        onClick={() => setOpen((v) => !v)}
        className="flex size-9 cursor-pointer items-center justify-center overflow-hidden rounded-full bg-gray-200 text-gray-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-teal"
      >
        {/* placeholder: later this can show profiles.avatar_url */}
        <User className="size-5" aria-hidden="true" />
      </button>

      {open && (
        <div
          id="user-menu"
          role="menu"
          className="absolute left-0 top-full z-50 mt-2 w-44 rounded-lg border border-gray-200 bg-white py-1 shadow-lg shadow-[#0000001F]"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onLogout();
            }}
            className="flex w-full cursor-pointer items-center gap-2 px-4 py-2.5 text-start text-text-black hover:bg-background-light-gray"
          >
            <LogOut className="size-4 text-secondary-teal" aria-hidden="true" />
            تسجيل الخروج
          </button>
        </div>
      )}
    </div>
  );
}
