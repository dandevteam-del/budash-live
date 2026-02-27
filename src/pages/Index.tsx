import { useState } from "react";
import AgeGate from "@/components/AgeGate";
import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import ShopCollection from "@/components/ShopCollection";
import CategoryGrid from "@/components/CategoryGrid";
import AboutSection from "@/components/AboutSection";
import Footer from "@/components/Footer";

const Index = () => {
  const [verified, setVerified] = useState(false);

  if (!verified) {
    return <AgeGate onVerified={() => setVerified(true)} />;
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main>
        <HeroSection />
        <ShopCollection />
        <CategoryGrid />
        <AboutSection />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
