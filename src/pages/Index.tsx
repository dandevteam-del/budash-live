import { useState } from "react";
import AgeGate from "@/components/AgeGate";
import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import HeirloomCollection from "@/components/HeirloomCollection";
import ShopCollection from "@/components/ShopCollection";
import MixNMatch from "@/components/MixNMatch";
import CategoryGrid from "@/components/CategoryGrid";
import HighTAC from "@/components/HighTAC";
import BestDispensary from "@/components/BestDispensary";
import AboutSection from "@/components/AboutSection";
import Footer from "@/components/Footer";
import BudtenderChat from "@/components/BudtenderChat";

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
        <HeirloomCollection />
        <ShopCollection />
        <MixNMatch />
        <CategoryGrid />
        <HighTAC />
        <BestDispensary />
        <AboutSection />
      </main>
      <Footer />
      <BudtenderChat />
    </div>
  );
};

export default Index;
