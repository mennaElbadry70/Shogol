import { Suspense } from "react";
import { CircleCheck } from "lucide-react";
import PageSkeleton from "@/components/profile/page-skeleton";
import ProfileSection from "@/components/profile/profile-section";
import LevelDots from "@/components/profile/level-dots";
import { getFreelancer } from "@/lib/data/freelancer";

const sites = [
  { key: "haraj", label: "حراج", color: "bg-blue-600" },
  { key: "mostaql", label: "مستقل", color: "bg-neutral-800" },
  { key: "bahr", label: "بحر", color: "bg-sky-400" },
];

// the page itself reads no data: the Suspense boundary is right here, and the data
// is loaded one level down (this is what cacheComponents / instant navigation expects)
export default function FreelancerProfilePage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ProfileContent />
    </Suspense>
  );
}

async function ProfileContent() {
  const f = await getFreelancer();

  return (
    <>
      <ProfileSection title="معلوماتك الشخصية">
        <dl className="flex flex-col gap-3 text-sm">
          <div className="flex gap-3">
            <dt className="font-bold text-text-black">البريد الإلكتروني</dt>
            <dd className="text-text-gray">{f.email}</dd>
          </div>
          <div className="flex gap-3">
            <dt className="font-bold text-text-black">رقم الجوال</dt>
            <dd className="text-text-gray" dir="ltr">{f.phone || "—"}</dd>
          </div>
          <div className="flex gap-3">
            <dt className="font-bold text-text-black">بلد الاقامة</dt>
            <dd className="text-text-gray">{f.country || "—"}</dd>
          </div>
          <div className="flex gap-3">
            <dt className="font-bold text-text-black">النوع</dt>
            <dd className="text-text-gray">{f.gender === "male" ? "ذكر" : f.gender === "female" ? "أنثى" : "—"}</dd>
          </div>
        </dl>
      </ProfileSection>

      <ProfileSection title="نبذة عني">
        <p className="text-sm leading-7 text-text-gray">{f.bio || "لم تتم إضافة نبذة بعد"}</p>
      </ProfileSection>

      <ProfileSection title="مجالات الاختصاص">
        <ul className="flex flex-wrap gap-2">
          {f.specialties.map((s) => (
            <li key={s.id} className="rounded-md border border-secondary-teal px-3 py-1 text-xs text-secondary-teal">
              {s.name}
            </li>
          ))}
        </ul>
      </ProfileSection>

      <ProfileSection title="الشهادات والدورات">
        {f.certificates.length === 0 ? (
          <p className="text-sm text-text-gray">لم تتم الإضافة بعد</p>
        ) : (
          <ul className="flex flex-col gap-3">
          {f.certificates.map((s) => (
            <li key={s.name} className="flex items-center justify-between text-sm text-text-gray">
              {s.name}
              <LevelDots level={s.level} />
            </li>
          ))}
        </ul>
        )}
      </ProfileSection>

      <ProfileSection title="اللغات">
        {f.languages.length === 0 ? (
          <p className="text-sm text-text-gray">لم تتم الإضافة بعد</p>
        ) : (
          <ul className="flex flex-col gap-3">
          {f.languages.map((l) => (
            <li key={l.name} className="flex items-center justify-between text-sm text-text-gray">
              {l.name}
              <LevelDots level={l.level} />
            </li>
          ))}
        </ul>
        )}
      </ProfileSection>

      <div className="grid gap-4 md:grid-cols-2">
        <ProfileSection title="أوسمة">
          {f.badges.length === 0 ? (
          <p className="text-sm text-text-gray">لم تتم الإضافة بعد</p>
        ) : (
          <ul className="flex gap-6">
            {f.badges.map((b, i) => (
              <li key={i} className="flex flex-col items-center gap-1 text-xs text-text-gray">
                <span className="text-3xl" aria-hidden="true">{b.icon}</span>
                {b.label}
              </li>
            ))}
          </ul>
        )}
        </ProfileSection>

        <ProfileSection title="توثيقات">
          <ul className="flex flex-col gap-3 text-xs text-text-gray">
            {f.verifications.map((v) => (
              <li key={v.label} className="flex items-center gap-2">
                <CircleCheck
                  className={`size-4 ${v.verified ? "text-notify-green" : "text-gray-300"}`}
                  aria-hidden="true"
                />
                {v.label}
              </li>
            ))}
          </ul>
        </ProfileSection>
      </div>

      <ProfileSection title="مواقع شغلي الاخرى">
        <ul className="flex gap-3">
          {sites.filter((s) => f.links[s.key]).map((s) => (
            <li key={s.key}>
              <a
                href={f.links[s.key]}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex size-10 items-center justify-center rounded text-[10px] font-bold text-white ${s.color}`}
              >
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      </ProfileSection>
    </>
  );
}
