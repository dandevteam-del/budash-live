import { useState } from "react";
import AgeGate from "@/components/AgeGate";
import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import HeirloomCollection from "@/components/HeirloomCollection";
import ShopCollection from "@/components/ShopCollection";
import MixNMatch from "@/components/MixNMatch";
import CategoryGrid from "@/components/CategoryGrid";
import HighTHC from "@/components/HighTAC";
import BestDispensary from "@/components/BestDispensary";
import AboutSection from "@/components/AboutSection";
import Footer from "@/components/Footer";
import BudtenderChat from "@/components/BudtenderChat";
import ScrollReveal from "@/components/ScrollReveal";
import ROICalculator from "@/components/ROICalculator";
import MobileOrderButton from "@/components/MobileOrderButton";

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
        <ScrollReveal><HeirloomCollection /></ScrollReveal>
        <ScrollReveal delay={0.05}><ShopCollection /></ScrollReveal>
        <ScrollReveal delay={0.05}><MixNMatch /></ScrollReveal>
        <ScrollReveal delay={0.05}><CategoryGrid /></ScrollReveal>
        <ScrollReveal delay={0.05}><HighTHC /></ScrollReveal>
        <ScrollReveal delay={0.05}><BestDispensary /></ScrollReveal>
        <ScrollReveal delay={0.05}><AboutSection /></ScrollReveal>
        <ROICalculator />
      </main>
      <Footer />
      <MobileOrderButton />
      <BudtenderChat />
    </div>
  );
};

export default Index;
