import { Wallet } from "lucide-react";
import ComingSoon from "@/components/freelancer/coming-soon";

// TODO: build from the XD frame
export default function WalletPage() {
  return (
    <ComingSoon
      icon={Wallet}
      title="المحفظة الإلكترونية"
      text="ستتمكن من متابعة رصيدك وعمليات السحب والإيداع من هنا."
    />
  );
}
