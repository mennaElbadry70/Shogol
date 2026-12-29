import { Suspense } from "react";
import PageSkeleton from "@/components/profile/page-skeleton";
import PasswordSettings from "@/components/settings/password-settings";
import { getClient } from "@/lib/data/freelancer";

export default function SettingsPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <SettingsContent />
    </Suspense>
  );
}

async function SettingsContent() {
  const client = await getClient();
  return <PasswordSettings email={client.email} />;
}
