import { Star, Award, Shield, Leaf } from "lucide-react";
import dispensaryImg from "@/assets/dispensary-interior.jpg";

const BestDispensary = () => {
  return (
    <section className="relative py-28 overflow-hidden">
      {/* Background */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${dispensaryImg})` }}
      />
      <div className="absolute inset-0 bg-background/80" />

      <div className="relative z-10 max-w-6xl mx-auto px-6">
        <div className="text-center mb-16">
          <div className="flex items-center justify-center gap-2 mb-4">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="w-5 h-5 fill-primary text-primary" />
            ))}
          </div>
          <h2
            className="text-foreground text-3xl sm:text-5xl font-bold uppercase tracking-wide mb-6 leading-tight"
            style={{ fontFamily: "var(--font-display)" }}
          >
            The Heirloom Collective is the
            <br />
            <span className="text-primary">Best Dispensary in Massachusetts</span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto leading-relaxed">
            Voted by the community and recognized for our commitment to quality, service, 
            and the finest cannabis products in the state. Serving Hadley & Bernardston.
          </p>
        </div>

        {/* Feature cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              icon: Leaf,
              title: "Premium Flower",
              desc: "Hand-selected, locally grown craft cannabis from top Massachusetts cultivators.",
            },
            {
              icon: Award,
              title: "Award Winning",
              desc: "Recognized for excellence in product quality and customer experience.",
            },
            {
              icon: Shield,
              title: "Lab Tested",
              desc: "Every product is rigorously tested for purity, potency, and safety.",
            },
            {
              icon: Star,
              title: "5-Star Service",
              desc: "Knowledgeable budtenders ready to help you find the perfect product.",
            },
          ].map((feature) => (
            <div
              key={feature.title}
              className="bg-card/80 backdrop-blur-sm rounded-lg p-6 border border-secondary/50 text-center"
            >
              <feature.icon className="w-8 h-8 text-primary mx-auto mb-4" />
              <h3
                className="text-foreground text-lg font-bold uppercase tracking-wide mb-2"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {feature.title}
              </h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                {feature.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default BestDispensary;
