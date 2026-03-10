import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Helmet } from "react-helmet-async";

const PrivacyPolicy = () => {
  return (
    <>
      <Helmet>
        <title>Privacy Policy | Buddash.ai</title>
        <meta name="description" content="Buddash.ai privacy policy — how we collect, use, and protect your information." />
      </Helmet>
      <Navbar />
      <main className="min-h-screen bg-background pt-32 pb-20">
        <div className="max-w-3xl mx-auto px-6">
          <h1
            className="text-foreground text-4xl font-bold uppercase tracking-wide mb-8"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Privacy Policy
          </h1>
          <p className="text-muted-foreground text-sm mb-6">Last updated: March 2026</p>

          <div className="space-y-8 text-foreground/80 text-sm leading-relaxed">
            <section>
              <h2 className="text-foreground text-lg font-semibold uppercase tracking-wide mb-3" style={{ fontFamily: "var(--font-display)" }}>
                Information We Collect
              </h2>
              <p>
                When you use Buddash.ai, we may collect information you provide directly — such as your name, email address, phone number, and delivery address when placing orders. We also collect usage data including pages visited, search queries, and device information to improve our service.
              </p>
            </section>

            <section>
              <h2 className="text-foreground text-lg font-semibold uppercase tracking-wide mb-3" style={{ fontFamily: "var(--font-display)" }}>
                How We Use Your Information
              </h2>
              <ul className="list-disc list-inside space-y-2">
                <li>Process and fulfill your orders</li>
                <li>Communicate order status and delivery updates</li>
                <li>Improve our platform and user experience</li>
                <li>Send promotional offers (with your consent)</li>
                <li>Comply with legal obligations</li>
              </ul>
            </section>

            <section>
              <h2 className="text-foreground text-lg font-semibold uppercase tracking-wide mb-3" style={{ fontFamily: "var(--font-display)" }}>
                Data Sharing
              </h2>
              <p>
                We share your information only with dispensary partners to fulfill orders, payment processors to complete transactions, and delivery personnel to complete deliveries. We do not sell your personal information to third parties.
              </p>
            </section>

            <section>
              <h2 className="text-foreground text-lg font-semibold uppercase tracking-wide mb-3" style={{ fontFamily: "var(--font-display)" }}>
                Data Security
              </h2>
              <p>
                We implement industry-standard security measures to protect your data, including encryption in transit and at rest. However, no method of transmission over the internet is 100% secure.
              </p>
            </section>

            <section>
              <h2 className="text-foreground text-lg font-semibold uppercase tracking-wide mb-3" style={{ fontFamily: "var(--font-display)" }}>
                Your Rights
              </h2>
              <p>
                You may request access to, correction of, or deletion of your personal information at any time by contacting us at hello@buddash.ai.
              </p>
            </section>

            <section>
              <h2 className="text-foreground text-lg font-semibold uppercase tracking-wide mb-3" style={{ fontFamily: "var(--font-display)" }}>
                Contact
              </h2>
              <p>
                For questions about this privacy policy, contact us at <a href="mailto:hello@buddash.ai" className="text-primary hover:underline">hello@buddash.ai</a>.
              </p>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
};

export default PrivacyPolicy;
