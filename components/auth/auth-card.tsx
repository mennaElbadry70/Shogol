import type { ReactNode } from "react";
import Image from "next/image";

type AuthCardProps = {
  title?: string;
  subtitle?: string;
  showLogo?: boolean;
  // wider card, for steps with two columns (the skills step)
  wide?: boolean;
  children: ReactNode;
};

// the white centered card shared by every login / register step
export default function AuthCard({
  title,
  subtitle,
  showLogo = true,
  wide = false,
  children,
}: AuthCardProps) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background-light-gray p-4">
      <div
        className={`flex w-full flex-col rounded-md bg-background-white px-5 py-6 shadow-sm sm:px-8 sm:py-7 ${
          wide ? "max-w-[64rem]" : "max-w-md lg:w-134"
        }`}
      >
        <div className="mb-6 mt-4 flex flex-col items-center gap-6">
          {showLogo && (
            <Image
              src="/wesbitLogoText.avif"
              alt="شغل"
              width={100}
              height={100}
              priority
              className="h-auto w-24"
            />
          )}
          {title && <h1 className="sub-heading">{title}</h1>}
          {subtitle && (
            <p className="text-center text-sm text-text-black">{subtitle}</p>
          )}
        </div>
        {children}
      </div>
    </div>
  );
}
