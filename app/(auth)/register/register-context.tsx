"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";

export type RegisterData = {
  role: "client" | "freelancer" | null;
  accountKind: "individual" | "company" | null;
  username: string;
  fullName: string;
  email: string;
  password: string;
  gender: "male" | "female";
  nationalId: string;
  nationality: string;
  commercialRegister: string;
  country: string;
  region: string;
  city: string;
  district: string;
  files: File[];
  skillIds: number[];
};

const initialData: RegisterData = {
  role: null,
  accountKind: null,
  username: "",
  fullName: "",
  email: "",
  password: "",
  gender: "male",
  nationalId: "",
  nationality: "",
  commercialRegister: "",
  country: "",
  region: "",
  city: "",
  district: "",
  files: [],
  skillIds: [],
};

type RegisterContextValue = {
  data: RegisterData;
  update: (partial: Partial<RegisterData>) => void;
  reset: () => void;
};

const RegisterContext = createContext<RegisterContextValue | null>(null);

// keeps what the user typed while they move between the register steps
// (each step is its own route, the layout stays mounted in between)
export function RegisterProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<RegisterData>(initialData);

  const update = useCallback(
    (partial: Partial<RegisterData>) =>
      setData((prev) => ({ ...prev, ...partial })),
    [],
  );
  const reset = useCallback(() => setData(initialData), []);

  const value = useMemo(
    () => ({ data, update, reset }),
    [data, update, reset],
  );

  return (
    <RegisterContext.Provider value={value}>
      {children}
    </RegisterContext.Provider>
  );
}

export function useRegister() {
  const ctx = useContext(RegisterContext);
  if (!ctx) throw new Error("useRegister must be used inside RegisterProvider");
  return ctx;
}

// if a step is opened directly (or after a refresh) send the user back to the start
export function useStepGuard(allowed: boolean) {
  const router = useRouter();
  useEffect(() => {
    if (!allowed) router.replace("/register");
  }, [allowed, router]);
}
