import type { Metadata } from "next";
import Link from "next/link";
import { Eye, Globe, ShieldCheck, Target, TrendingUp, Zap, type LucideIcon } from "lucide-react";
import Breadcrumb from "@/components/pages/breadcrumb";

export const metadata: Metadata = {
  title: "معلومات عن شغل | منصة شغل",
};

const pillars: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: ShieldCheck,
    title: "الموثوقية",
    text: "توثيق مراحل العمل والاتفاقيات عبر غرفة العمليات وميثاق الشرف المهني.",
  },
  {
    icon: Eye,
    title: "الشفافية",
    text: "ربط مباشر وواضح بين الطرفين بدون أي شروط أو عمولات مخفية.",
  },
  {
    icon: Zap,
    title: "السرعة",
    text: "بنية تحتية متطورة لتسريع عملية الربط والتواصل الفوري وإنجاز المهام.",
  },
  {
    icon: TrendingUp,
    title: "التطور",
    text: "نستمع لمقترحات المجتمع ونحدث المنصة بشكل مستدام.",
  },
];

export default function AboutPage() {
  return (
    <div className="wrapper py-8">
      <Breadcrumb current="معلومات عن شغل" />

      {/* hero */}
      <section className="mt-8 rounded-3xl border-t-4 border-secondary-teal bg-background-light-gray px-6 py-14 text-center lg:px-16">
        <span className="rounded-full bg-secondary-teal/10 px-4 py-1 text-sm font-bold text-secondary-teal">
          قصتنا
        </span>
        <h1 className="mx-auto mt-6 max-w-3xl text-3xl font-bold leading-tight text-supporting-blue lg:text-[45px]">
          نبني جسور الثقة المباشرة بين الكفاءات وأصحاب الطلبات
        </h1>
        <p className="mx-auto mt-6 max-w-3xl leading-8 text-text-gray">
          شغل ليست مجرد منصة للعمل الحر؛ بل هي مجتمع مهني متكامل يهدف إلى تمكين الكفاءات المحلية
          والعربية، وتوفير بيئة موثوقة لتنظيم وتوثيق الاتفاقيات المهنية عبر ميثاق الشرف وغرفة
          العمليات الذكية.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/register"
            className="w-full rounded-xl bg-secondary-teal px-8 py-3.5 text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-teal sm:w-auto"
          >
            انضم لمجتمع شغل
          </Link>
          <Link
            href="/"
            className="w-full rounded-xl border border-secondary-teal bg-white px-8 py-3.5 text-secondary-teal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-teal sm:w-auto"
          >
            تصفح الخدمات
          </Link>
        </div>
      </section>

      {/* mission + vision */}
      <section className="mt-10 grid gap-6 md:grid-cols-2">
        <article className="flex flex-col gap-3 rounded-lg bg-background-white p-6 shadow-lg shadow-[#0000001F]">
          <span className="flex size-12 items-center justify-center rounded-xl bg-secondary-teal/10 text-secondary-teal">
            <Target className="size-6" aria-hidden="true" />
          </span>
          <h2 className="text-xl font-bold text-supporting-blue">رسالتنا</h2>
          <p className="leading-8 text-text-gray">
            تمكين المشتغلين في السعودية والوطن العربي من الوصول إلى آفاق جديدة من الاستقلالية
            المادية، وتسهيل عملية إنجاز المشروعات للشركات ورواد الأعمال عبر ربطهم بأفضل الكفاءات
            بأقل جهد وأعلى موثوقية.
          </p>
        </article>

        <article className="flex flex-col gap-3 rounded-lg bg-background-white p-6 shadow-lg shadow-[#0000001F]">
          <span className="flex size-12 items-center justify-center rounded-xl bg-secondary-teal/10 text-secondary-teal">
            <Globe className="size-6" aria-hidden="true" />
          </span>
          <h2 className="text-xl font-bold text-supporting-blue">رؤيتنا</h2>
          <p className="leading-8 text-text-gray">
            أن نكون المظلة الأولى والاقتصاد المرن الأقوى للصناعات الرقمية والخدمات الشاملة في
            الوطن العربي والشرق الأوسط، وأن تصبح كلمة “شغل” رديفاً للثقة والإنجاز العالي.
          </p>
        </article>
      </section>

      {/* pillars */}
      <section className="my-14 text-center">
        <h2 className="text-3xl font-bold text-supporting-blue lg:text-[40px]">
          ركائز العمل في منصة شغل
        </h2>
        <p className="mt-2 text-text-gray">
          مبادئنا لا تتجزأ، ونحن نضعها أمام أعيننا في كل تحديث وفي كل خطوة تخطوها المنصة.
        </p>

        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {pillars.map(({ icon: Icon, title, text }) => (
            <li
              key={title}
              className="flex flex-col items-center gap-2 rounded-lg bg-background-light-gray p-6"
            >
              <span className="flex size-12 items-center justify-center rounded-full bg-secondary-teal/10 text-secondary-teal">
                <Icon className="size-6" aria-hidden="true" />
              </span>
              <h3 className="font-bold text-supporting-blue">{title}</h3>
              <p className="text-sm leading-7 text-text-gray">{text}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
