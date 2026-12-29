import Link from "next/link";

export default function DeliverButton({ offerId }: { offerId: number }) {
  return (
    <Link
      href={`/offers/${offerId}/deliver`}
      className="w-full rounded-lg bg-secondary-teal px-6 py-2.5 text-center text-sm text-white sm:w-auto"
    >
      تسليم الطلب
    </Link>
  );
}
