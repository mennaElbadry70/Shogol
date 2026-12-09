import type { Metadata } from "next";
import Link from "next/link";
import {
  BookOpen,
  ChevronLeft,
  Cpu,
  HelpCircle,
  Mail,
  MessageSquare,
  Phone,
  Send,
  ShieldAlert,
  Ticket,
  type LucideIcon,
} from "lucide-react";
import Breadcrumb from "@/components/pages/breadcrumb";

export const metadata: Metadata = {
  title: "مركز الدعم والمساعدة | منصة شغل",
};

type SupportCard = {
  icon: LucideIcon;
  title: string;
  text: string;
  href?: string; // no href = not available yet
};

const cards: SupportCard[] = [
  {
    icon: BookOpen,
    title: "الأسئلة الشائعة",
    text: "إجابات لأكثر الأسئلة شيوعاً حول استخدام المنصة",
    href: "/faq",
  },
  {
    icon: Cpu,
    title: "التشخيص الذكي",
    text: "أداة فحص تلقائي لأداء المنصة وحالة حسابك",
  },
  {
    icon: MessageSquare,
    title: "المحادثة المباشرة",
    text: "تواصل مع فريق الدعم عبر المحادثة الفورية",
  },
  {
    icon: ShieldAlert,
    title: "النزاعات والتحكيم وتذاكر الدعم",
    text: "إذا واجهت مشكلة مع مشتغل أو عميل، ارفع تذكرة مباشرة لفريق الدعم",
    href: "#ticket",
  },
];

const inputClass =
  "w-full rounded-lg border border-solid border-[#D1DBE1] bg-background-light-gray px-4 py-3 text-sm text-text-black placeholder:text-[#9aa7b0] focus:outline-2 focus:outline-secondary-teal";

const categories = ["استفسار عام", "مشكلة تقنية", "نزاع أو تحكيم", "الحساب والتوثيق", "اقتراح"];

export default function SupportPage() {
  return (
    <div className="wrapper py-8">
      <Breadcrumb current="مركز الدعم والمساعدة" />

      {/* heading */}
      <header className="mt-8 flex flex-col items-center gap-4 text-center">
        <span className="flex items-center gap-2 rounded-full bg-secondary-teal/10 px-4 py-1.5 text-sm text-secondary-teal">
          <HelpCircle className="size-4" aria-hidden="true" />
          مركز الدعم والمساعدة
        </span>
        <h1 className="text-3xl font-bold text-supporting-blue lg:text-[45px]">كيف يمكننا مساعدتك؟</h1>
        <p className="max-w-2xl text-text-gray">
          فريق الدعم في منصة شغل جاهز لمساعدتك على مدار الساعة. اختر طريقة التواصل المناسبة لك.
        </p>
      </header>

      {/* help options */}
      <ul className="mt-10 grid gap-4 md:grid-cols-2">
        {cards.map(({ icon: Icon, title, text, href }) => {
          const body = (
            <>
              <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-secondary-teal/10 text-secondary-teal">
                <Icon className="size-6" aria-hidden="true" />
              </span>
              <span className="flex-1">
                <span className="block font-bold text-supporting-blue">{title}</span>
                <span className="mt-1 block text-sm leading-6 text-text-gray">{text}</span>
              </span>
              {href ? (
                <ChevronLeft className="size-4 shrink-0 text-text-gray" aria-hidden="true" />
              ) : (
                <span className="shrink-0 rounded-full bg-gray-100 px-2 py-0.5 text-[11px] text-text-gray">
                  قريباً
                </span>
              )}
            </>
          );
          const cardClass =
            "flex items-center gap-4 rounded-lg border border-gray-200 bg-background-white p-5";

          return (
            <li key={title}>
              {href ? (
                <Link href={href} className={`${cardClass} hover:border-secondary-teal`}>
                  {body}
                </Link>
              ) : (
                <div className={`${cardClass} opacity-80`}>{body}</div>
              )}
            </li>
          );
        })}
      </ul>

      {/* ticket form (design only for now) */}
      <section
        id="ticket"
        className="mt-12 scroll-mt-8 rounded-2xl bg-background-white p-6 shadow-lg shadow-[#0000001F] lg:p-8"
      >
        <div className="flex items-center gap-4">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-secondary-teal text-white">
            <Ticket className="size-6" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-xl font-bold text-supporting-blue">فتح تذكرة دعم فني مباشرة</h2>
            <p className="text-sm text-text-gray">
              تصل تذكرتك مباشرة إلى لوحة قيادة فريق الدعم الفني في منصة شُغل ويتم إشعارك فور الرد عليها.
            </p>
          </div>
        </div>

        <form className="mt-6 flex flex-col gap-5">
          <div className="grid gap-5 md:grid-cols-3">
            <div className="flex flex-col gap-2">
              <label htmlFor="ticket-name" className="text-sm text-text-black">
                الاسم الكامل<span className="text-red-500"> *</span>
              </label>
              <input id="ticket-name" type="text" autoComplete="name" className={inputClass} />
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="ticket-phone" className="text-sm text-text-black">
                رقم الجوال
              </label>
              <input
                id="ticket-phone"
                type="tel"
                dir="ltr"
                placeholder="05XXXXXXXX"
                autoComplete="tel"
                className={inputClass}
              />
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="ticket-email" className="text-sm text-text-black">
                البريد الإلكتروني
              </label>
              <input id="ticket-email" type="email" dir="ltr" autoComplete="email" className={inputClass} />
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div className="flex flex-col gap-2">
              <label htmlFor="ticket-category" className="text-sm text-text-black">
                تصنيف التذكرة
              </label>
              <select id="ticket-category" className={inputClass}>
                {categories.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="ticket-subject" className="text-sm text-text-black">
                عنوان موجز للموضوع
              </label>
              <input
                id="ticket-subject"
                type="text"
                placeholder="مثال: استفسار حول نشر طلب جديد"
                className={inputClass}
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="ticket-message" className="text-sm text-text-black">
              تفاصيل الرسالة أو المشكلة<span className="text-red-500"> *</span>
            </label>
            <textarea
              id="ticket-message"
              placeholder="اشرح لنا كيف يمكننا مساعدتك بالتفصيل..."
              className={`${inputClass} h-32 resize-none`}
            />
          </div>

          <div className="flex flex-col items-start gap-2">
            {/* sending tickets comes later, with the support feature */}
            <button
              type="button"
              disabled
              className="flex items-center gap-2 rounded-lg bg-secondary-teal px-8 py-3.5 text-white opacity-60"
            >
              إرسال تذكرة الدعم الفني
              <Send className="size-4" aria-hidden="true" />
            </button>
            <p className="text-xs text-text-gray">إرسال التذاكر سيتم تفعيله قريباً، وحتى ذلك الحين راسلنا على البريد أدناه.</p>
          </div>
        </form>
      </section>

      {/* direct contact */}
      <section className="my-12 text-center">
        <h2 className="text-xl font-bold text-supporting-blue">تواصل معنا مباشرة</h2>
        <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <a
            href="mailto:support@shogol.sa"
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-secondary-teal px-6 py-3 text-secondary-teal sm:w-auto"
          >
            <Mail className="size-4" aria-hidden="true" />
            <span dir="ltr">support@shogol.sa</span>
          </a>
          {/* TODO: add the WhatsApp number, then make it a link (https://wa.me/<number>) */}
          <span
            title="قريباً"
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-gray-200 px-6 py-3 text-text-gray sm:w-auto"
          >
            <Phone className="size-4" aria-hidden="true" />
            تواصل عبر الواتساب
          </span>
        </div>
      </section>
    </div>
  );
}
