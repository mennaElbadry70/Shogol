import type { ButtonHTMLAttributes } from "react";

export default function ButtonSmall({
  children,
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={`w-fit cursor-pointer whitespace-nowrap rounded-lg bg-secondary-teal px-10 py-2.5 text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-teal disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
