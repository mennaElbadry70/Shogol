import { Users } from "lucide-react";
import ComingSoon from "@/components/freelancer/coming-soon";

// TODO: build from the XD frame together with the client side
export default function ClientRequestsPage() {
  return (
    <ComingSoon
      icon={Users}
      title="طلبات العملاء"
      text="ستظهر هنا طلبات العملاء المناسبة لمجالاتك."
    />
  );
}
