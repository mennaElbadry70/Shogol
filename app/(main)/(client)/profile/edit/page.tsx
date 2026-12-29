import { Suspense } from "react";
import EditClientForm from "@/components/profile/edit-client-form";
import PageSkeleton from "@/components/profile/page-skeleton";
import { getClient } from "@/lib/data/freelancer";

export default function EditClientProfilePage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <EditContent />
    </Suspense>
  );
}

async function EditContent() {
  return <EditClientForm freelancer={await getClient()} />;
}
