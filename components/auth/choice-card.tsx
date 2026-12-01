import type { LucideIcon } from "lucide-react";

type ChoiceCardProps = {
  icon: LucideIcon;
  label: string;
  onClick: () => void;
};

// big clickable card used for "account type" steps
export default function ChoiceCard({
  icon: Icon,
  label,
  onClick,
}: ChoiceCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-36 flex-1 cursor-pointer flex-col items-center justify-center gap-3 rounded-lg border border-solid border-[#D1DBE1] bg-background-light-gray p-3 transition hover:border-secondary-teal focus-visible:outline-2 focus-visible:outline-secondary-teal"
    >
      <Icon className="size-10 text-secondary-teal" aria-hidden="true" />
      <span className="font-bold text-supporting-blue">{label}</span>
    </button>
  );
}
