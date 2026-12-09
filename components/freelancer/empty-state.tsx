import type { ReactNode } from "react";

export default function EmptyState({ icon, text }: { icon?: ReactNode; text: string }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-lg bg-background-white p-12 text-center text-text-gray">
      {icon}
      <p className="text-sm">{text}</p>
    </div>
  );
}
