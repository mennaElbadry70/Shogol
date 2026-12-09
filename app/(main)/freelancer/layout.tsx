import { Suspense, type ReactNode } from "react";
import { EllipsisVertical, Share2 } from "lucide-react";
import ProfileSidebar from "@/components/profile/profile-sidebar";
import { getFreelancer } from "@/lib/data/freelancer";

// Header, search bar and footer come from app/(main)/layout.tsx.
// This layout adds the banner + sidebar for every page under /freelancer/...
// (cacheComponents is on, so anything that reads the database sits inside <Suspense>)
export default function FreelancerLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {/* cover banner */}
      <div className="h-32 bg-supporting-blue sm:h-52">
        <div className="wrapper flex justify-start gap-2 pt-4">
          <button type="button" aria-label="مشاركة" className="rounded bg-secondary-teal p-1.5 text-white">
            <Share2 className="size-4" aria-hidden="true" />
          </button>
          <button type="button" aria-label="المزيد" className="rounded bg-secondary-teal p-1.5 text-white">
            <EllipsisVertical className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* first child = right column in RTL */}
      <div className="wrapper mb-20 grid items-start gap-6 lg:grid-cols-[300px_1fr]">
        <div className="lg:-mt-20">
          <Suspense fallback={<div className="h-96 rounded-md bg-background-white shadow-sm" />}>
            <Sidebar />
          </Suspense>
        </div>
        <div className="mt-6 flex flex-col gap-4">{children}</div>
      </div>
    </>
  );
}

async function Sidebar() {
  const freelancer = await getFreelancer();
  return <ProfileSidebar freelancer={freelancer} />;
}
