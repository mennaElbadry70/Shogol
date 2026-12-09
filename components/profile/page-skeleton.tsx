// shown while a /freelancer/... page loads its data
export default function PageSkeleton() {
  return (
    <div role="status" className="rounded-md bg-background-white p-10 text-center text-sm text-text-gray shadow-sm">
      جاري التحميل...
    </div>
  );
}
