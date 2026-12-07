import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import {AuthRedirectRoute} from '@/components/AuthRedirectRoute'
import {AuthRedirectRouteDashboard} from '@/components/AuthRedirectRouteDashboard'
import { ProtectedRoute1 } from "@/components/ProtectedRouteDashboard";
import { ProtectedRoute2 } from "@/components/ProtectedRoutePayment";
import { TransitionSkeleton } from "@/components/ui/TransitionSkeleton.jsx";
import { lazy, useEffect } from "react";
import ScrollToTop from "@/components/ScrollToTop"
import SiteLayout from "@/components/landing/SiteLayout";
import { ViewTransitionProvider } from "@/components/ViewTransition";

// Pages (eager — landing / auth / 404)
import Index from "./pages/Index1";
import { AuthLayout } from "@/layouts/AuthLayout";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import NotFound from "./pages/NotFound";
import AuthCallback from "./pages/AuthCallback";
import VerifyDonation from "./pages/VerifyDonation";
import VerifyProofPage from "./pages/VerifyProofPage";
import Payment from "./pages/Payment1";
import DonationSuccess1 from "./pages/DonationSuccess";
import DonationFailed from "./pages/DonationFailure";
import Receipt from "./pages/Receipt";
import SecurityCodeDisplay from "./pages/SecurityCodeDisplay";
import PublicEvents from "@/pages/Events";
import About from "@/pages/About";
import Contact from "@/pages/Contact";
import Index2 from "./pages/Index2";
import Events2 from "./pages/Events2";
import About2 from "./pages/About2";
import Contact2 from "./pages/Contact2";


// Dashboard (layout is eager — small shell; page content is lazy)
import Layout from "./lenis";
import DashboardLayout from "./layouts/DashboardLayout2";
const Dashboard = lazy(() => import("./pages/Dashboard5"));
const Families = lazy(() => import("./pages/dashboard/Families2"));
const FamilyProfile = lazy(() => import("./pages/dashboard/FamilyProfile1"));
const FamilyForm = lazy(() => import("./pages/dashboard/FamilyForm"));
const Donors = lazy(() => import("./pages/dashboard/Donors1"));
const DonorProfile = lazy(() => import("./pages/dashboard/DonorProfile1"));
const DonorForm = lazy(() => import("./pages/dashboard/DonorForm"));
const Donations = lazy(() => import("./pages/dashboard/Donations2"));
const DonationProfile = lazy(() => import("./pages/dashboard/DonationProfile1"));
const DonationForm = lazy(() => import("./pages/dashboard/DonationForm"));
const Campaigns = lazy(() => import("./pages/dashboard/Campaigns"));
const Events = lazy(() => import("./pages/dashboard/Events"));
const Events1Page = lazy(() => import("./pages/dashboard/Events1"));
const EventProfile = lazy(() => import("./pages/dashboard/EventProfile1"));
const Finances = lazy(() => import("./pages/dashboard/Finances"));
const Settings = lazy(() => import("./pages/dashboard/Settings1"));
const ReportsAnalytics = lazy(() => import("./pages/dashboard/Reports3"));
const UserManagement = lazy(() => import("./pages/dashboard/UserManagement"));


const App = () => {
  useEffect(() => {
  fetch('/api').catch(() => {}); // wake up render
  }, [])

  return (
  // In your app's entry point (main.jsx or App.jsx)
  <Layout>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter
          future={{
            v7_relativeSplatPath: true,
          }}
        >
          <TransitionSkeleton>
            <ScrollToTop />
            
            <Routes>
              {/* Awwwards v2 suite — independent layout (own HUD nav + footer2) */}
              <Route path="/v2" element={<Index2 />} />
              <Route path="/v2/events" element={<Events2 />} />
              <Route path="/v2/about" element={<About2 />} />
              <Route path="/v2/contact" element={<Contact2 />} />
              <Route path="/events2" element={<Events2 />} />
              <Route path="/about2" element={<About2 />} />
              <Route path="/contact2" element={<Contact2 />} />

               <Route element={<ViewTransitionProvider><SiteLayout /> </ViewTransitionProvider>}>

                  <Route path="/" element={<Index />} />
                  <Route path="/events" element={<PublicEvents />} />
                  <Route path="/about" element={<About />} />
                  <Route path="/contact" element={<Contact />} />
              
               </Route>

              {/* Public auth routes with unified persistent AuthShell (continuous 60fps blur-bridge crossfade) */}
              <Route
                element={
                  <AuthRedirectRouteDashboard>
                    <AuthLayout />
                  </AuthRedirectRouteDashboard>
                }
              >
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
              </Route>
              <Route path="/auth/callback" element={<AuthCallback />} />
              {/* <Route path="/payment" element={<Payment />} /> */}
              <Route path="/verify-donation/:token" element={<VerifyDonation />} />
              <Route path="/verify/receipt/:serial" element={<VerifyProofPage />} />
              <Route path="/donation-success1" element={<DonationSuccess1 />} />
              <Route path="/donation-failure" element={<DonationFailed />} />
              <Route path="/receipt/:txRef" element={<Receipt />} />
              <Route path="/security-code" element={<SecurityCodeDisplay />} />
              <Route 
                path="/payment" 
                element={
                  <ProtectedRoute2>
                    <Payment />
                  </ProtectedRoute2>
                } 
              />

              {/* Protected dashboard routes */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute1>
                    <DashboardLayout />
                  </ProtectedRoute1>
                }
              >
                <Route index element={<Dashboard />} />
                <Route path="families" element={<Families />} />
                <Route path="families/new" element={<FamilyForm />} />
                <Route path="families/:id" element={<FamilyProfile />} />
                <Route path="families/:id/edit" element={<FamilyForm />} />
                <Route path="donors" element={<Donors />} />
                <Route path="donors/new" element={<DonorForm />} />
                <Route path="donors/:id" element={<DonorProfile />} />
                <Route path="donors/edit/:id" element={<DonorForm />} />
                <Route path="donations" element={<Donations />} />
                <Route path="donations/new" element={<DonationForm />} />
                <Route path="donations/:id" element={<DonationProfile />} />
                <Route path="donations/edit/:id" element={<DonationForm />} />
                <Route path="campaigns" element={<Campaigns />} />
                <Route path="events" element={<Events1Page />} />
                <Route path="events/:id" element={<EventProfile />} />
                <Route path="finances" element={<Finances />} />
                <Route path="reports" element={<ReportsAnalytics />} />
                <Route path="users" element={<UserManagement />} />
                <Route path="settings" element={<Settings />} />
              </Route>

              {/* 404 */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </TransitionSkeleton>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </Layout>
  // In your app's entry point (main.jsx or App.jsx)
);
}
export default App;
