import { Suspense } from "react";
import { CircleCheck } from "lucide-react";
import PageSkeleton from "@/components/profile/page-skeleton";
import ProfileSection from "@/components/profile/profile-section";
import LevelDots from "@/components/profile/level-dots";
import { getClient } from "@/lib/data/freelancer";

export default function ClientProfilePage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ProfileContent />
    </Suspense>
  );
}

async function ProfileContent() {
  const f = await getClient();
  // the freelance document only matters for freelancers
  const verifications = f.verifications.filter((v) => v.label !== "وثيقة العمل الحر");

  return (
    <div className="flex flex-col gap-4">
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

      <ProfileSection title="توثيقات">
          <ul className="flex flex-col gap-3 text-xs text-text-gray">
            {verifications.map((v) => (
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
  );
}
