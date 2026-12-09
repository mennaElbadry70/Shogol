import type { Metadata } from "next";
import Link from "next/link";
import { LifeBuoy, Minus, Plus } from "lucide-react";
import Breadcrumb from "@/components/pages/breadcrumb";

export const metadata: Metadata = {
  title: "الأسئلة الشائعة | منصة شغل",
};

const faqs = [
  {
    q: "كيف تضمن منصة شغل حقوق الطرفين؟",
    a: "تعتمد المنصة نظام “غرفة العمليات الموثقة وميثاق الشرف المهني”، حيث يتم توثيق كافة مراحل الاتفاق والتسليم داخل المنصة. كما يؤثر التزام الطرفين بشكل مباشر على نقاط الشرف (Honor Score) والتقييم العام، وفي حال حدوث خلاف تتولى لجنة التحكيم مراجعة سجل المحادثات والمرفقات الموثقة داخل المنصة.",
  },
  {
    q: "ما هي عمولة منصة شغل على المشاريع والخدمات؟",
    a: "منصة شغل تعمل كوسيط تقني للربط وتوثيق الاتفاقيات، ويتم التعامل المالي بشكل مباشر ومستقل بين صاحب الطلب والمشتغل دون استقطاع عمولة أو وساطة مالية من قيمة الاتفاق.",
  },
  {
    q: "هل يمكنني التسجيل كمشتغل بدون سجل تجاري؟",
    a: "نعم بالتأكيد! منصة شغل تدعم الكفاءات الفردية، ويمكنك توثيق حسابك باستخدام بطاقة الهوية الوطنية كـ “مشتغل فرد” وتقديم خدماتك بشكل نظامي وقانوني.",
  },
  {
    q: "كيف تتم التسوية المالية بين صاحب الطلب والمشتغل؟",
    a: "يتم الاتفاق على قيمة العمل وجدولة مراحل الإنجاز عبر غرفة العمليات داخل المنصة، بينما تتم التسوية المالية والتحويل بشكل مباشر بين الطرفين وفق المراحل الموثقة في الاتفاقية.",
  },
  {
    q: "ماذا أفعل إذا تأخر الطرف الآخر في الرد أو الالتزام بالاتفاق؟",
    a: "يمكنك توثيق التسليم عبر غرفة العمليات أو رفع طلب تحكيم (نزاع) ليقوم فريق المنصة بمراجعة سجل المحادثات وتحديث حالة الطلب وتطبيق لوائح ميثاق الشرف ونقاط الموثوقية على الطرف المخل.",
  },
  {
    q: "تواصلت مع العميل خارج الموقع (عبر واتساب)، هل حقوقي المهنية محفوظة؟",
    a: "لا. حماية حقوقك المهنية وتوثيق إنجازك في سجل ميثاق الشرف مشروط بأن يكون كافة الاتفاق وإرسال المرفقات والمحادثات داخل المنصة حصراً.",
  },
];

export default function FaqPage() {
  return (
    <div className="wrapper py-8">
      <Breadcrumb current="الأسئلة الشائعة" />

      <div className="mt-8 mb-12 max-w-5xl">
        <h1 className="text-xl font-bold text-text-black">الأسئلة الشائعة</h1>
        <p className="mt-2 text-text-gray">
          جمعنا لك أبرز الأسئلة المتكررة لنجعل استخدامك لمنصة شغل شفافاً ومريحاً.
        </p>

        {/* native <details>: opens and closes without any JavaScript */}
        <div className="mt-6">
          {faqs.map((item, i) => (
            <details
              key={item.q}
              open={i === 0}
              className="group border-b border-dashed border-gray-300 py-5"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold text-text-black [&::-webkit-details-marker]:hidden">
                {item.q}
                <span className="shrink-0 text-text-black" aria-hidden="true">
                  <Plus className="size-4 group-open:hidden" />
                  <Minus className="hidden size-4 group-open:block" />
                </span>
              </summary>
              <p className="mt-4 text-sm leading-8 text-text-gray">{item.a}</p>
            </details>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-center gap-3 rounded-2xl bg-background-light-gray p-8 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-secondary-teal/10 text-secondary-teal">
            <LifeBuoy className="size-6" aria-hidden="true" />
          </span>
          <h2 className="font-bold text-supporting-blue">لم تجد إجابة لسؤالك؟</h2>
          <p className="text-sm text-text-gray">
            نحن نتواجد هنا للإجابة على جميع استفساراتك الفنية أو المالية.
          </p>
          <Link
            href="/support"
            className="mt-2 rounded-lg bg-secondary-teal px-8 py-3 text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-teal"
          >
            الذهاب لمركز الدعم والمساعدة
          </Link>
        </div>
      </div>
    </div>
  );
}
