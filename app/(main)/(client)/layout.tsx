import { Suspense, type ReactNode } from "react";
import PageSkeleton from "@/components/profile/page-skeleton";
import ProfileSidebar from "@/components/profile/profile-sidebar";
import { getAccount } from "@/lib/data/freelancer";

// banner + sidebar for the client's pages. Freelancers also open /my-requests and
// /notifications from the header, so they get the page without the client sidebar.
export default function ClientLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<div className="wrapper py-6"><PageSkeleton /></div>}>
      <Shell>{children}</Shell>
    </Suspense>
  );
}

async function Shell({ children }: { children: ReactNode }) {
  const account = await getAccount();
  if (account.role !== "client") return children;

  return (
    <>
      <div className="h-32 bg-supporting-blue sm:h-52" />
      <div className="wrapper mb-20 grid items-start gap-6 lg:grid-cols-[300px_1fr]">
        <div className="lg:-mt-20">
          <ProfileSidebar freelancer={account} isClient />
        </div>
        {/* the pages bring their own page width, margin and padding: reset them inside the column */}
        <div className="mt-6 min-w-0 *:w-full! *:max-w-full! *:m-0! *:p-0!">{children}</div>
      </div>
    </>
  );
}
