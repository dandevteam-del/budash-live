import { useParams, Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { MapPin, ArrowRight, Navigation } from "lucide-react";

const FEEDER_CITIES: Record<string, { name: string; state: string; milesTo: string; nearestMiCity: string; copy: string }> = {
  "michigan-city": { name: "Michigan City", state: "IN", milesTo: "8 miles", nearestMiCity: "New Buffalo", copy: "Just 8 miles north on I-94, New Buffalo, MI has multiple licensed dispensaries — legal, convenient, and selection you won't find in Indiana." },
  "south-bend": { name: "South Bend", state: "IN", milesTo: "35 miles", nearestMiCity: "Buchanan/Niles", copy: "Buchanan and Niles, MI are just 35-40 minutes north on US-31. Multiple dispensaries with wide selections and daily deals." },
  "elkhart": { name: "Elkhart", state: "IN", milesTo: "40 miles", nearestMiCity: "Niles", copy: "Niles, MI is about 40 minutes northwest. Cross the state line and access Michigan's legal recreational cannabis market." },
  "chicago": { name: "Chicago", state: "IL", milesTo: "80 miles", nearestMiCity: "New Buffalo", copy: "New Buffalo, MI is just 80 miles from Chicago — closer than many Chicago dispensaries to the south suburbs. Stop in on your way through." },
  "valparaiso": { name: "Valparaiso", state: "IN", milesTo: "45 miles", nearestMiCity: "New Buffalo", copy: "New Buffalo, MI is about 45 minutes north on I-94. Lakeside Michigan town with multiple dispensaries right off the highway." },
};

const NearCity = () => {
  const { city } = useParams<{ city: string }>();
  const meta = city ? FEEDER_CITIES[city] : null;

  const cityName = meta?.name || city?.replace(/-/g, " ") || "Your City";
  const pageTitle = `Cannabis Dispensaries Near ${cityName}, ${meta?.state || "IN"} | SW Michigan`;
  const pageDesc = meta?.copy || `Find legal cannabis dispensaries near ${cityName}. Cross into SW Michigan for the nearest recreational marijuana stores.`;

  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: `Where is the nearest dispensary to ${cityName}?`,
        acceptedAnswer: {
          "@type": "Answer",
          text: `The nearest dispensaries to ${cityName} are in ${meta?.nearestMiCity || "SW Michigan"}, Michigan — about ${meta?.milesTo || "a short drive"} away.`,
        },
      },
      {
        "@type": "Question",
        name: `Is recreational cannabis legal near ${cityName}?`,
        acceptedAnswer: {
          "@type": "Answer",
          text: "Recreational cannabis is legal in Michigan. Dispensaries in SW Michigan (New Buffalo, Niles, Buchanan, Three Oaks) are just across the border and welcome all adults 21+.",
        },
      },
    ],
  };

  return (
    <>
      <Helmet>
        <title>{pageTitle} | Buddash.ai</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href={`https://buddash.ai/dispensaries-near/${city}`} />
        <script type="application/ld+json">{JSON.stringify(schema)}</script>
      </Helmet>

      <div className="min-h-screen bg-background">
        <div className="max-w-3xl mx-auto px-4 py-12">
          <div className="mb-10">
            <p className="text-primary text-sm font-semibold uppercase tracking-wider mb-2">Michigan Cannabis</p>
            <h1 className="text-4xl font-bold text-foreground mb-3" style={{ fontFamily: "var(--font-display)" }}>
              Dispensaries Near {cityName}, {meta?.state || "IN"}
            </h1>
            <p className="text-muted-foreground text-lg">{pageDesc}</p>
          </div>

          {meta && (
            <div className="bg-primary/10 border border-primary/30 rounded-2xl p-6 mb-10 flex items-start gap-4">
              <Navigation className="w-8 h-8 text-primary shrink-0 mt-1" />
              <div>
                <h2 className="text-foreground font-bold text-lg mb-1" style={{ fontFamily: "var(--font-display)" }}>
                  {meta.milesTo} to {meta.nearestMiCity}, MI
                </h2>
                <p className="text-muted-foreground text-sm">{meta.copy}</p>
              </div>
            </div>
          )}

          <div className="space-y-4 mb-10">
            <h2 className="text-foreground font-bold text-xl" style={{ fontFamily: "var(--font-display)" }}>
              Browse SW Michigan Dispensaries
            </h2>
            {[
              { city: "new-buffalo-mi", label: "New Buffalo, MI", desc: "Right off I-94 exit — closest Michigan city to the border" },
              { city: "three-oaks-mi", label: "Three Oaks, MI", desc: "Scenic small town, 10 min from New Buffalo" },
              { city: "buchanan-mi", label: "Buchanan, MI", desc: "Multiple dispensaries, 30 min from South Bend" },
              { city: "niles-mi", label: "Niles, MI", desc: "Largest selection in the corridor" },
              { city: "dowagiac-mi", label: "Dowagiac, MI", desc: "Northwest Indiana border area" },
            ].map((loc) => (
              <Link key={loc.city} to={`/dispensaries/${loc.city}`} className="flex items-center gap-4 bg-card border border-secondary rounded-xl p-5 hover:border-primary/40 transition-colors group">
                <MapPin className="w-5 h-5 text-primary shrink-0" />
                <div className="flex-1">
                  <p className="text-foreground font-semibold group-hover:text-primary transition-colors">{loc.label}</p>
                  <p className="text-muted-foreground text-sm">{loc.desc}</p>
                </div>
                <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
              </Link>
            ))}
          </div>

          <div className="bg-card border border-secondary rounded-2xl p-6">
            <h3 className="text-foreground font-bold text-lg mb-3" style={{ fontFamily: "var(--font-display)" }}>What to Know Before You Cross</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>• You must be 21+ with a valid government-issued ID</li>
              <li>• You can purchase up to 2.5 oz of flower per visit</li>
              <li>• Cash and cards accepted at most dispensaries</li>
              <li>• Do not transport cannabis back across state lines</li>
              <li>• Many dispensaries offer online ordering for faster pickup</li>
            </ul>
          </div>
        </div>
      </div>
    </>
  );
};

export default NearCity;
