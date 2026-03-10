import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Helmet } from "react-helmet-async";

const TermsOfUse = () => {
  return (
    <>
      <Helmet>
        <title>Terms of Use | Buddash.ai</title>
        <meta name="description" content="Buddash.ai terms of use — rules and guidelines for using our cannabis marketplace platform." />
      </Helmet>
      <Navbar />
      <main className="min-h-screen bg-background pt-32 pb-20">
        <div className="max-w-3xl mx-auto px-6">
          <h1
            className="text-foreground text-4xl font-bold uppercase tracking-wide mb-8"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Terms of Use
          </h1>
          <p className="text-muted-foreground text-sm mb-6">Last updated: March 2026</p>

          <div className="space-y-8 text-foreground/80 text-sm leading-relaxed">
            <section>
              <h2 className="text-foreground text-lg font-semibold uppercase tracking-wide mb-3" style={{ fontFamily: "var(--font-display)" }}>
                Age Requirement
              </h2>
              <p>
                You must be at least 21 years of age for recreational cannabis purchases, or 18 years of age with a valid medical marijuana card, to use Buddash.ai. By using this platform, you confirm that you meet the applicable age requirements.
              </p>
            </section>

            <section>
              <h2 className="text-foreground text-lg font-semibold uppercase tracking-wide mb-3" style={{ fontFamily: "var(--font-display)" }}>
                Platform Use
              </h2>
              <p>
                Buddash.ai is a cannabis marketplace platform connecting consumers with licensed dispensaries in SW Michigan. We facilitate browsing, ordering, and delivery coordination but do not directly sell cannabis products. All products are sold by licensed dispensary partners.
              </p>
            </section>

            <section>
              <h2 className="text-foreground text-lg font-semibold uppercase tracking-wide mb-3" style={{ fontFamily: "var(--font-display)" }}>
                Orders & Payments
              </h2>
              <ul className="list-disc list-inside space-y-2">
                <li>All orders are subject to dispensary availability and verification</li>
                <li>Prices displayed are set by individual dispensaries and may change</li>
                <li>Valid government-issued ID is required at pickup or delivery</li>
                <li>Delivery fees and minimums vary by dispensary</li>
                <li>Cancellations are subject to dispensary policies</li>
              </ul>
            </section>

            <section>
              <h2 className="text-foreground text-lg font-semibold uppercase tracking-wide mb-3" style={{ fontFamily: "var(--font-display)" }}>
                User Accounts
              </h2>
              <p>
                You are responsible for maintaining the confidentiality of your account credentials. You agree not to share your account or use another person's account without authorization.
              </p>
            </section>

            <section>
              <h2 className="text-foreground text-lg font-semibold uppercase tracking-wide mb-3" style={{ fontFamily: "var(--font-display)" }}>
                Limitation of Liability
              </h2>
              <p>
                Buddash.ai provides this platform "as is" and makes no warranties regarding product quality, availability, or delivery times. Our liability is limited to the amount paid for the specific order in question. We are not responsible for the actions of dispensary partners or delivery personnel.
              </p>
            </section>

            <section>
              <h2 className="text-foreground text-lg font-semibold uppercase tracking-wide mb-3" style={{ fontFamily: "var(--font-display)" }}>
                Changes to Terms
              </h2>
              <p>
                We may update these terms at any time. Continued use of Buddash.ai after changes constitutes acceptance of the updated terms.
              </p>
            </section>

            <section>
              <h2 className="text-foreground text-lg font-semibold uppercase tracking-wide mb-3" style={{ fontFamily: "var(--font-display)" }}>
                Contact
              </h2>
              <p>
                Questions about these terms? Contact us at <a href="mailto:hello@buddash.ai" className="text-primary hover:underline">hello@buddash.ai</a>.
              </p>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
};

export default TermsOfUse;
