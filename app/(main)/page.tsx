import HeroSection from "@/components/home/hero-section";
import PriceSection from "@/components/home/price-section";
import UserCategories from "@/components/home/users-categories";
import FreelancersSection from "@/components/home/freelancers-section";
import ContactSection from "@/components/home/contact-section";

// header, search bar and footer now come from app/(main)/layout.tsx
export default function Home() {
  return (
    <>
      <HeroSection />
      <PriceSection />
      <UserCategories />
      <FreelancersSection />
      <ContactSection />
    </>
  );
}
