import type { LucideIcon } from "lucide-react";

// placeholder for pages we have no design / data for yet
export default function ComingSoon({
  icon: Icon,
  title,
  text,
}: {
  icon: LucideIcon;
  title: string;
  text: string;
}) {
  return (
    <section className="flex flex-col items-center gap-3 rounded-md bg-background-white p-12 text-center shadow-sm">
      <Icon className="size-12 text-secondary-teal" aria-hidden="true" />
      <h1 className="font-bold text-supporting-blue">{title}</h1>
      <p className="text-sm text-text-gray">{text}</p>
    </section>
  );
}
