import type { Level } from "@/types/freelancer";

// read-only 5 squares (preview page)
export default function LevelDots({ level }: { level: Level }) {
  return (
    <div className="flex gap-1" role="img" aria-label={`المستوى ${level} من 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span
          key={n}
          className={`size-3.5 ${n <= level ? "bg-secondary-teal" : "bg-gray-300"}`}
        />
      ))}
    </div>
  );
}
