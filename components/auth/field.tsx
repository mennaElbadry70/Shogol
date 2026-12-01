"use client";

import { useState, type ComponentProps, type ReactNode } from "react";
import { Eye, EyeOff } from "lucide-react";

export const inputClass =
  "w-full rounded-lg border border-solid border-[#D1DBE1] bg-background-light-gray px-4 py-3 text-text-black placeholder:text-[#9aa7b0] focus:outline-2 focus:outline-secondary-teal";

type FieldProps = {
  label: string;
  required?: boolean;
  error?: string;
  children: ReactNode;
};

// label + control + error message
export function Field({ label, required, error, children }: FieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-text-black">
        {label}
        {required && <span className="text-red-500"> *</span>}
      </label>
      {children}
      {error && (
        <p role="alert" className="text-sm text-red-500">
          {error}
        </p>
      )}
    </div>
  );
}

// password input with a show / hide button
export function PasswordInput(props: ComponentProps<"input">) {
  const [show, setShow] = useState(false);

  return (
    <div className="relative">
      <input
        {...props}
        type={show ? "text" : "password"}
        className={`${inputClass} pl-11`}
      />
      <button
        type="button"
        onClick={() => setShow((v) => !v)}
        aria-label={show ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
        className="absolute left-3 top-1/2 -translate-y-1/2 cursor-pointer text-text-gray"
      >
        {show ? (
          <EyeOff className="size-5" aria-hidden="true" />
        ) : (
          <Eye className="size-5" aria-hidden="true" />
        )}
      </button>
    </div>
  );
}

export function FormError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p
      role="alert"
      className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600"
    >
      {message}
    </p>
  );
}
