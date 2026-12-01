"use client";

import { useRouter } from "next/navigation";
import { Building2, UserRound } from "lucide-react";
import AuthCard from "@/components/auth/auth-card";
import ChoiceCard from "@/components/auth/choice-card";
import ButtonSmall from "@/components/button-small";
import { useRegister, useStepGuard } from "../register-context";

// step 2 (freelancers only): individual or company
export default function RegisterAccountKind() {
  const router = useRouter();
  const { data, update } = useRegister();
  useStepGuard(data.role === "freelancer");

  function choose(accountKind: "individual" | "company") {
    update({ accountKind });
    router.push("/register/credentials");
  }

  return (
    <AuthCard title="نوع الحساب" subtitle="حدد نوع الحساب لا تقلق ، يمكن تغيير هذا لاحقا">
      <div className="flex gap-4">
        <ChoiceCard icon={UserRound} label="حساب فرد" onClick={() => choose("individual")} />
        <ChoiceCard icon={Building2} label="حساب شركة" onClick={() => choose("company")} />
      </div>

      <div className="mt-8 flex justify-end">
        <ButtonSmall type="button" onClick={() => router.push("/register")}>
          رجوع
        </ButtonSmall>
      </div>
    </AuthCard>
  );
}
