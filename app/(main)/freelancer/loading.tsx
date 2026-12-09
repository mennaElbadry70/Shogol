// shown while a /freelancer/... page loads its data (this is also the <Suspense> boundary
// that cacheComponents needs around the pages)
export default function Loading() {
  return (
    <div role="status" className="rounded-md bg-background-white p-10 text-center text-sm text-text-gray shadow-sm">
      جاري التحميل...
    </div>
  );
}
