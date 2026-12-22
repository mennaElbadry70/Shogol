import type { ComponentProps } from "react";

// accepts every normal <button> prop (type, disabled, onClick, className ...)
export default function ButtonBig({ className = "", ...props }: ComponentProps<"button">) {
  return (
    <button
      {...props}
      className={`w-full cursor-pointer rounded-lg bg-secondary-teal px-7 py-3.5 text-center text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-teal disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
    />
  );
}
