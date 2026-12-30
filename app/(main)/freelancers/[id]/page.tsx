import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BriefcaseBusiness, CircleCheck, MapPin, User } from "lucide-react";
import LevelDots from "@/components/profile/level-dots";
import PageSkeleton from "@/components/profile/page-skeleton";
import ProfileSection from "@/components/profile/profile-section";
import ShareLinks from "@/components/requests/share-links";
import { platforms } from "@/lib/profile-constants";
import { createClient } from "@/lib/supabase/server";
import type { LevelItem } from "@/types/freelancer";

type Props = { params: Promise<{ id: string }> };

// what get_public_freelancer() returns: public fields only
type PublicFreelancer = {
  id: string;
  fullName: string;
  jobTitle: string;
  bio: string;
  country: string;
  city: string;
  avatarUrl: string | null;
  available: boolean;
  completion: number;
  skills: string[];
  completedCount: number;
  offersCount: number;
  clientsCount: number;
  certificates: LevelItem[];
  languages: LevelItem[];
  gallery: { name: string; path: string }[];
  links: Record<string, string>;
  badges: { label: string; icon: string }[];
  isVerified: boolean;
};

// the public profile (XD frame "Web 1920 – 5")
export default function FreelancerPublicPage({ params }: Props) {
  return (
    <div className="bg-background-light-gray pb-10">
      <div className="h-36 bg-supporting-blue" />
      <Suspense fallback={<PageSkeleton />}>
        <Content params={params} />
      </Suspense>
    </div>
  );
}

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-3 border-t border-gray-100 p-4">
      <h2 className="text-sm font-bold text-text-black">{title}</h2>
      {children}
    </div>
  );
}

function Levels({ items }: { items: LevelItem[] }) {
  return (
    <ul className="flex flex-col gap-2">
      {items.map((i) => (
        <li key={i.name} className="flex items-center justify-between gap-2 text-xs text-text-gray">
          {i.name}
          <LevelDots level={i.level} />
        </li>
      ))}
    </ul>
  );
}

async function Content({ params }: Props) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_public_freelancer", { p_id: id });
  if (error) throw new Error("تعذر تحميل الملف الشخصي");
  if (!data) notFound();
  const f = data as PublicFreelancer;

  // only clients can start a chat; visitors are sent to login first (see proxy.ts)
  const { data: { user } } = await supabase.auth.getUser();
  const { data: viewer } = user
    ? await supabase.from("profiles").select("role").eq("id", user.id).single()
    : { data: null };
  const canContact = !user || viewer?.role === "client";

  const [{ data: ads }, { data: signed }] = await Promise.all([
    supabase
      .from("ads")
      .select("id, title, description, price, image_url")
      .eq("freelancer_id", id)
      .eq("status", "active")
      .order("created_at", { ascending: false }),
    f.gallery.length
      ? supabase.storage.from("portfolio").createSignedUrls(f.gallery.map((g) => g.path), 3600)
      : Promise.resolve({ data: [] as { signedUrl: string }[] }),
  ]);
  const files = f.gallery.map((g, i) => ({ ...g, url: signed?.[i]?.signedUrl ?? "" })).filter((g) => g.url);
  const links = platforms.filter((p) => f.links[p.key]);
  const stats = [
    ["الأشغال المنجزة", f.completedCount],
    ["الرد على الطلبات", f.offersCount],
    ["عدد العملاء", f.clientsCount],
  ];

  return (
    <div className="wrapper -mt-8 grid items-start gap-6 lg:grid-cols-[18rem_1fr]">
      {/* first column = right side in RTL */}
      <aside className="flex flex-col gap-3">
        <div className="rounded-lg bg-background-white">
          <div className="flex flex-col items-center gap-1 p-4 text-center">
            <div className="relative -mt-16 size-24">
              {f.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={f.avatarUrl} alt="" className="size-full rounded-md border border-gray-200 object-cover" />
              ) : (
                <span className="flex size-full items-center justify-center rounded-md border border-gray-200 bg-white">
                  <User className="size-14" aria-hidden="true" />
                </span>
              )}
              {f.available && <span role="img" aria-label="متاح للعمل" className="absolute -bottom-2 -right-2 size-5 rounded-full border-2 border-white bg-notify-green" />}
            </div>
            <h1 className="mt-3 font-bold text-supporting-blue">{f.fullName}</h1>
            <p className="text-xs text-text-gray">{f.jobTitle}</p>
            <p className="flex items-center gap-1 text-xs text-text-gray">
              <MapPin className="size-3" aria-hidden="true" />
              {[f.country, f.city].filter(Boolean).join("، ")}
            </p>
            <div className="mt-2 h-1.5 w-32 rounded-full bg-gray-200">
              <div className="h-full rounded-full bg-notify-green" style={{ width: `${f.completion}%` }} />
            </div>
            <p className="text-[10px] text-text-gray">{f.completion}%</p>
          </div>

          <dl className="grid grid-cols-3 bg-gray-100 py-4 text-center text-[11px]">
            {stats.map(([label, value]) => (
              <div key={label} className="flex flex-col gap-1">
                <dt className="text-text-gray">{label}</dt>
                <dd className="font-bold text-text-black">{value}</dd>
              </div>
            ))}
          </dl>

          {canContact && (
          <Block title="التواصل">
            <Link href={`/messages?with=${f.id}`} className="flex w-fit items-center gap-2 rounded border border-secondary-teal px-4 py-2 text-xs text-secondary-teal">
              <BriefcaseBusiness className="size-4" aria-hidden="true" />
              شغلني
            </Link>
          </Block>
          )}
          {f.skills.length > 0 && (
            <Block title="مجالات الاختصاص">
              <ul className="flex flex-wrap gap-2">
                {f.skills.map((s) => (
                  <li key={s} className="rounded-md border border-secondary-teal px-3 py-1 text-xs text-secondary-teal">{s}</li>
                ))}
              </ul>
            </Block>
          )}
          {f.certificates.length > 0 && (
            <Block title="الشهادات والدورات"><Levels items={f.certificates} /></Block>
          )}
          {f.languages.length > 0 && (
            <Block title="اللغات"><Levels items={f.languages} /></Block>
          )}
          {f.isVerified && (
            <Block title="توثيقات">
              <p className="flex items-center gap-2 text-xs text-text-gray">
                <CircleCheck className="size-4 text-notify-green" aria-hidden="true" />
                وثيقة العمل الحر
              </p>
            </Block>
          )}
          {f.badges.length > 0 && (
            <Block title="أوسمة">
              <ul className="flex gap-5">
                {f.badges.map((b) => (
                  <li key={b.label} className="flex flex-col items-center gap-1 text-xs text-text-gray">
                    <span className="text-3xl" aria-hidden="true">{b.icon}</span>
                    {b.label}
                  </li>
                ))}
              </ul>
            </Block>
          )}
          {links.length > 0 && (
            <Block title="مواقع شغلي الاخرى">
              <ul className="flex flex-wrap gap-2">
                {links.map((p) => {
                  const url = f.links[p.key];
                  return (
                    <li key={p.key}>
                      {/* typed by the user: always force http(s) */}
                      <a href={/^https?:\/\//i.test(url) ? url : `https://${url}`} target="_blank" rel="noopener noreferrer" className="block rounded bg-supporting-blue px-3 py-2 text-[11px] font-bold text-white">
                        {p.label}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </Block>
          )}
        </div>
        <ShareLinks path={`/freelancers/${f.id}`} />
      </aside>

      <div className="flex min-w-0 flex-col gap-4 lg:mt-8">
        <ProfileSection title="نبذة عني">
          <p className="whitespace-pre-line text-sm leading-7 text-text-gray">{f.bio || "لم تتم إضافة نبذة بعد"}</p>
        </ProfileSection>

        {files.length > 0 && (
          <ProfileSection title="صور الاعمال والشهادات">
            <ul className="flex snap-x gap-3 overflow-x-auto pb-2">
              {files.map((g) => (
                <li key={g.path} className="shrink-0 snap-start">
                  <a href={g.url} target="_blank" rel="noreferrer" className="flex h-52 w-72 items-center justify-center overflow-hidden rounded-lg bg-gray-100 text-xs text-text-gray">
                    {/\.(jpe?g|png|webp)$/i.test(g.path) ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={g.url} alt={g.name} className="size-full object-cover" />
                    ) : (
                      <bdi className="p-3">{g.name}</bdi>
                    )}
                  </a>
                </li>
              ))}
            </ul>
          </ProfileSection>
        )}

        {ads && ads.length > 0 && (
          <ProfileSection title="الاعلانات">
            <ul className="flex gap-3 overflow-x-auto pb-2">
              {ads.map((a) => (
                <li key={a.id} className="flex w-80 shrink-0 gap-3 rounded-lg border border-gray-100 p-3">
                  {a.image_url && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={a.image_url} alt="" className="size-24 rounded object-cover" />
                  )}
                  <div className="min-w-0 text-xs">
                    <h3 className="font-bold text-text-black">
                      <Link href={`/services/${a.id}`} className="hover:text-secondary-teal">{a.title}</Link>
                    </h3>
                    <p className="mt-1 line-clamp-3 text-text-gray">{a.description}</p>
                    {a.price !== null && <p className="mt-2 font-bold text-secondary-teal">{a.price} ريال</p>}
                  </div>
                </li>
              ))}
            </ul>
          </ProfileSection>
        )}
      </div>
    </div>
  );
}
