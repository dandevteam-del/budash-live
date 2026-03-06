import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import Index from "./pages/Index";
import Pricing from "./pages/Pricing";
import Menu from "./pages/Menu";
import Delivery from "./pages/Delivery";
import NotFound from "./pages/NotFound";
import CityPage from "./pages/dispensaries/CityPage";
import DispensaryProfile from "./pages/dispensaries/DispensaryProfile";
import SearchPage from "./pages/search/SearchPage";
import DealsPage from "./pages/deals/DealsPage";
import Login from "./pages/auth/Login";
import Signup from "./pages/auth/Signup";
import DashboardShell from "./components/dashboard/DashboardShell";
import DashboardOverview from "./pages/dashboard/DashboardOverview";
import DashboardListing from "./pages/dashboard/DashboardListing";
import DashboardMenu from "./pages/dashboard/DashboardMenu";
import DashboardDeals from "./pages/dashboard/DashboardDeals";
import DashboardAnalytics from "./pages/dashboard/DashboardAnalytics";
import DashboardLeads from "./pages/dashboard/DashboardLeads";
import CategoryCityPage from "./pages/category/CategoryCityPage";
import StrainPage from "./pages/strains/StrainPage";
import PriceComparison from "./pages/compare/PriceComparison";
import ClaimDispensary from "./pages/dispensaries/ClaimDispensary";
import OutreachDashboard from "./pages/outreach/OutreachDashboard";
import ZeusCommandCenter from "./pages/zeus/ZeusCommandCenter";
import ForDispensaries from "./pages/landing/ForDispensaries";

const queryClient = new QueryClient();

const App = () => (
  <HelmetProvider>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            {/* Consumer / marketing routes */}
            <Route path="/" element={<Index />} />
            <Route path="/pricing" element={<Pricing />} />
            <Route path="/for-dispensaries" element={<ForDispensaries />} />
            <Route path="/menu" element={<Menu />} />
            <Route path="/delivery" element={<Delivery />} />
            <Route path="/dispensaries/:city" element={<CityPage />} />
            <Route path="/dispensary/:slug" element={<DispensaryProfile />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/deals" element={<DealsPage />} />
            <Route path="/deals/:city" element={<DealsPage />} />
            <Route path="/category/:category/:city" element={<CategoryCityPage />} />
            <Route path="/strains/:slug" element={<StrainPage />} />
            <Route path="/compare/:city" element={<PriceComparison />} />
            <Route path="/claim/:slug" element={<ClaimDispensary />} />

            {/* Auth routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />

            {/* Admin top-level shortcuts */}
            <Route path="/admin/outreach" element={<OutreachDashboard />} />
            <Route path="/admin/zeus" element={<ZeusCommandCenter />} />

            {/* Dashboard routes */}
            <Route path="/dashboard" element={<DashboardShell />}>
              <Route index element={<DashboardOverview />} />
              <Route path="listing" element={<DashboardListing />} />
              <Route path="menu" element={<DashboardMenu />} />
              <Route path="deals" element={<DashboardDeals />} />
              <Route path="analytics" element={<DashboardAnalytics />} />
              <Route path="leads" element={<DashboardLeads />} />
              <Route path="outreach" element={<OutreachDashboard />} />
              <Route path="zeus" element={<ZeusCommandCenter />} />
            </Route>

            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </HelmetProvider>
);

export default App;
