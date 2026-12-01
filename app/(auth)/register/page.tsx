"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Laptop, UserRound } from "lucide-react";
import AuthCard from "@/components/auth/auth-card";
import ChoiceCard from "@/components/auth/choice-card";
import ButtonSmall from "@/components/button-small";
import { useRegister } from "./register-context";

// step 1: freelancer (مشتغل) or client (مستخدم)
export default function RegisterRole() {
  const router = useRouter();
  const { update } = useRegister();

  function choose(role: "freelancer" | "client") {
    update({ role, accountKind: null });
    router.push(role === "freelancer" ? "/register/account-kind" : "/register/credentials");
  }

  return (
    <AuthCard title="نوع الحساب" subtitle="حدد نوع الحساب لا تقلق ، يمكن تغيير هذا لاحقا">
      <div className="flex gap-4">
        <ChoiceCard icon={Laptop} label="حساب مشتغل" onClick={() => choose("freelancer")} />
        <ChoiceCard icon={UserRound} label="حساب مستخدم" onClick={() => choose("client")} />
      </div>

      <div className="mt-8 flex justify-end">
        <ButtonSmall type="button" onClick={() => router.push("/")}>
          رجوع
        </ButtonSmall>
      </div>

      <hr className="my-3 border-[#c4ccd1]" />
      <p className="text-center text-text-black">
        لديك حساب بالفعل{" "}
        <Link href="/login" className="text-secondary-teal">
          تسجيل الدخول
        </Link>
      </p>
    </AuthCard>
  );
}
