import type { ButtonHTMLAttributes } from "react";

export default function ButtonBig({
  children,
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={`w-full cursor-pointer rounded-lg bg-secondary-teal px-7 py-3.5 text-center text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-teal disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
