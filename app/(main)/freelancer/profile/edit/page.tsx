import { Suspense } from "react";
import EditProfileForm from "@/components/profile/edit-profile-form";
import PageSkeleton from "@/components/profile/page-skeleton";
import { getFreelancer, getSkillOptions } from "@/lib/data/freelancer";

// the page itself reads no data: the Suspense boundary is right here, and the data
// is loaded one level down (this is what cacheComponents / instant navigation expects)
export default function EditFreelancerProfilePage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <EditContent />
    </Suspense>
  );
}

async function EditContent() {
  const [freelancer, skillOptions] = await Promise.all([getFreelancer(), getSkillOptions()]);
  return <EditProfileForm freelancer={freelancer} skillOptions={skillOptions} />;
}
