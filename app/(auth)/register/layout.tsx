import type { ReactNode } from "react";
import { RegisterProvider } from "./register-context";

export default function RegisterLayout({ children }: { children: ReactNode }) {
  return <RegisterProvider>{children}</RegisterProvider>;
}
