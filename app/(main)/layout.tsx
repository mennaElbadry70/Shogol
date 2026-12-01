import type { ReactNode } from "react";
import Header from "@/components/home/header";
import WebsiteSearch from "@/components/home/website-search";
import Footer from "@/components/home/footer";

// shared by every page of the site except login / register (those live in the (auth) group)
export default function MainLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Header />
      <WebsiteSearch />
      <main className="flex-1">{children}</main>
      <Footer />
    </>
  );
}
