import type { ReactNode } from "react";

type Props = { title: string; children: ReactNode; className?: string };

// white card with a title and the short teal underline, used by every block
export default function ProfileSection({ title, children, className = "" }: Props) {
  return (
    <section className={`rounded-md bg-background-white p-6 shadow-sm ${className}`}>
      <h2 className="mb-5 w-fit font-bold text-text-black">
        {title}
        <span className="mt-1 block h-0.5 w-6 bg-secondary-teal" />
      </h2>
      {children}
    </section>
  );
}
