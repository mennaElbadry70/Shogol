"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import OtpInput from "react-otp-input";
import AuthCard from "@/components/auth/auth-card";
import { FormError } from "@/components/auth/field";
import ButtonBig from "@/components/button-big";
import { createClient } from "@/lib/supabase/client";
import { uploadPortfolio } from "@/lib/upload-portfolio";
import { useRegister, useStepGuard } from "../register-context";

const CODE_LENGTH = 6; // Supabase email codes have 6 digits by default
const RESEND_SECONDS = 60;

// last step: the user types the code Supabase sent to their email
export default function RegisterVerify() {
  const router = useRouter();
  const { data, reset } = useRegister();
  useStepGuard(data.email !== "");

  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(RESEND_SECONDS);

  // countdown for the "resend" link
  useEffect(() => {
    if (cooldown <= 0) return;
    const id = setTimeout(() => setCooldown((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [cooldown]);

  async function verify() {
    if (otp.length < CODE_LENGTH) {
      setError("أدخل الرمز كاملا");
      return;
    }
    setError("");
    setInfo("");
    setLoading(true);

    const supabase = createClient();
    const { data: result, error: verifyError } = await supabase.auth.verifyOtp({
      email: data.email,
      token: otp,
      type: "signup",
    });

    if (verifyError || !result.user) {
      setLoading(false);
      setError("الرمز غير صحيح أو انتهت صلاحيته");
      return;
    }

    // the user is logged in now, so the files can be uploaded
    if (data.role === "freelancer") {
      await uploadPortfolio(supabase, result.user.id, data.files);
    }

    reset();
    router.replace("/profile");
    router.refresh();
  }

  async function resend() {
    setError("");
    const supabase = createClient();
    const { error: resendError } = await supabase.auth.resend({
      type: "signup",
      email: data.email,
    });
    if (resendError) {
      setError("تعذر إرسال الرمز، حاول بعد قليل");
      return;
    }
    setInfo("تم إرسال رمز جديد إلى بريدك الإلكتروني");
    setCooldown(RESEND_SECONDS);
  }

  return (
    <AuthCard
      title="رمز التحقق"
      subtitle={`أرسلنا رمزا من ${CODE_LENGTH} أرقام إلى ${data.email}`}
    >
      <div className="flex flex-col items-center gap-6">
        <div dir="ltr">
          <OtpInput
            value={otp}
            onChange={setOtp}
            numInputs={CODE_LENGTH}
            inputType="tel"
            renderInput={(props) => <input {...props} />}
            containerStyle="flex justify-center gap-2"
            inputStyle="w-11! h-12 rounded-xl border border-[#D1DBE1] bg-background-light-gray text-xl text-text-black focus:border-secondary-teal focus:outline-none"
          />
        </div>

        <p className="text-text-black">
          لم يصلك الرمز{" "}
          {cooldown > 0 ? (
            <span className="text-text-gray">
              يمكنك الإعادة بعد {cooldown} ثانية
            </span>
          ) : (
            <button
              type="button"
              onClick={resend}
              className="cursor-pointer text-secondary-teal"
            >
              إعادة إرسال رمز التأكيد
            </button>
          )}
        </p>

        <div className="w-full">
          <FormError message={error} />
          {info && (
            <p className="text-center text-sm text-secondary-teal">{info}</p>
          )}
        </div>

        <ButtonBig type="button" onClick={verify} disabled={loading}>
          {loading ? "جاري التحقق..." : "التالي"}
        </ButtonBig>
      </div>
    </AuthCard>
  );
}

// menna78$bc001
