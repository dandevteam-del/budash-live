import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { lazy, Suspense } from "react";
import { CartProvider } from "./components/CartContext";
import Cart from "./components/Cart";
import MerchantAssistant from "./components/MerchantAssistant";

// ── Consumer Pages ──────────────────────────────────────────────────────────
import Index from "./pages/Index";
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
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsOfUse from "./pages/TermsOfUse";

// ── Phase 2: Dashboard Pages (lazy) ────────────────────────────────────────
const DashboardBilling = lazy(() => import("./pages/dashboard/DashboardBilling"));
const DashboardOrders = lazy(() => import("./pages/dashboard/DashboardOrders"));
const DashboardStaffing = lazy(() => import("./pages/dashboard/DashboardStaffing"));

// ── Phase 3: Ordering (lazy) ────────────────────────────────────────────────
const OrderStatusPage = lazy(() => import("./pages/orders/OrderStatusPage"));

// ── Phase 4: Staffing (lazy) ────────────────────────────────────────────────
const StaffingPage = lazy(() => import("./pages/staffing/StaffingPage"));
const WorkerOnboarding = lazy(() => import("./pages/staffing/WorkerOnboarding"));
const WorkerDashboard = lazy(() => import("./pages/staffing/WorkerDashboard"));

// ── Phase 6: SEO Pages (lazy) ───────────────────────────────────────────────
const BestDispensariesCity = lazy(() => import("./pages/seo/BestDispensariesCity"));
const NearCity = lazy(() => import("./pages/seo/NearCity"));

// ── Menu Connector + Closing Framework (lazy) ───────────────────────────────
const DashboardMenuConnector = lazy(() => import("./pages/dashboard/DashboardMenuConnector"));
const ClosingDemo = lazy(() => import("./pages/close/ClosingDemo"));

// ── Phase 7: Admin (lazy) ───────────────────────────────────────────────────
const AdminLayout = lazy(() => import("./pages/admin/AdminLayout"));
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));
const AdminDispensaries = lazy(() => import("./pages/admin/AdminDispensaries"));
const AdminOrders = lazy(() => import("./pages/admin/AdminOrders"));
const AdminStaffing = lazy(() => import("./pages/admin/AdminStaffing"));
const AdminOnboarding = lazy(() => import("./pages/admin/AdminOnboarding"));
const AdminZeus = lazy(() => import("./pages/admin/AdminZeus"));
const AdminPrefill = lazy(() => import("./pages/admin/AdminPrefill"));

const queryClient = new QueryClient();

const PageLoader = () => (
  <div className="flex items-center justify-center min-h-screen bg-background">
    <div className="w-8 h-8 border-2 border-buddash-blue border-t-transparent rounded-full animate-spin" />
  </div>
);

const App = () => (
  <HelmetProvider>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <CartProvider>
        <Cart />
        <BrowserRouter>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              {/* Consumer routes */}
              <Route path="/" element={<Index />} />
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
              <Route path="/privacy" element={<PrivacyPolicy />} />
              <Route path="/terms" element={<TermsOfUse />} />

              {/* Auth routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />

              {/* Phase 3: Orders */}
              <Route path="/orders/:id" element={<OrderStatusPage />} />

              {/* Phase 4: Staffing */}
              <Route path="/staffing" element={<StaffingPage />} />
              <Route path="/workers/join" element={<WorkerOnboarding />} />
              <Route path="/workers/dashboard" element={<WorkerDashboard />} />

              {/* Closing Demo / Receptionist Mode */}
              <Route path="/demo" element={<ClosingDemo />} />
              <Route path="/demo/:slug" element={<ClosingDemo />} />

              {/* Phase 6: SEO */}
              <Route path="/best-dispensaries/:city" element={<BestDispensariesCity />} />
              <Route path="/dispensaries-near/:city" element={<NearCity />} />

              {/* Dashboard routes */}
              <Route path="/dashboard" element={<DashboardShell />}>
                <Route index element={<DashboardOverview />} />
                <Route path="listing" element={<DashboardListing />} />
                <Route path="menu" element={<DashboardMenu />} />
                <Route path="deals" element={<DashboardDeals />} />
                <Route path="analytics" element={<DashboardAnalytics />} />
                <Route path="leads" element={<DashboardLeads />} />
                {/* Phase 2 additions */}
                <Route path="orders" element={<DashboardOrders />} />
                <Route path="billing" element={<DashboardBilling />} />
                <Route path="staffing" element={<DashboardStaffing />} />
                <Route path="menu-connector" element={<DashboardMenuConnector />} />
              </Route>

              {/* Phase 7: Admin */}
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<AdminDashboard />} />
                <Route path="dispensaries" element={<AdminDispensaries />} />
                <Route path="prefill" element={<AdminPrefill />} />
                <Route path="orders" element={<AdminOrders />} />
                <Route path="staffing" element={<AdminStaffing />} />
                <Route path="onboarding" element={<AdminOnboarding />} />
                <Route path="zeus" element={<AdminZeus />} />
              </Route>

              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
          <MerchantAssistant />
        </BrowserRouter>
        </CartProvider>
      </TooltipProvider>
    </QueryClientProvider>
  </HelmetProvider>
);

export default App;
