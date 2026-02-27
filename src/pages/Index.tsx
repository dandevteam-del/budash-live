import { useState } from "react";
import AgeGate from "@/components/AgeGate";

const Index = () => {
  const [verified, setVerified] = useState(false);

  if (!verified) {
    return <AgeGate onVerified={() => setVerified(true)} />;
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="text-center">
        <h1
          className="text-4xl font-bold text-foreground mb-4 uppercase tracking-wide"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Welcome to The Heirloom Collective
        </h1>
        <p className="text-muted-foreground text-lg">
          Premium craft cannabis, grown with care.
        </p>
      </div>
    </div>
  );
};

export default Index;
