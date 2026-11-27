import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { useEffect, lazy, Suspense } from 'react';
import { MotionConfig } from 'framer-motion';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import StickyMobileCTA from './components/layout/StickyMobileCTA';
import ScrollProgress from './components/layout/ScrollProgress';
import { AuthProvider, ProtectedRoute } from './portal/AuthContext';

// HomePage is eager — it's the LCP route, no delay wanted
import HomePage from './pages/HomePage';

// All other pages lazy-loaded — only downloaded when the route is visited
const AboutPage          = lazy(() => import('./pages/AboutPage'));
const ServicesPage       = lazy(() => import('./pages/ServicesPage'));
const ServiceDetailPage              = lazy(() => import('./pages/services/ServiceDetailPage'));
const WebsiteDevelopmentPage         = lazy(() => import('./pages/services/WebsiteDevelopmentPage'));
const MobileAppDevelopmentPage       = lazy(() => import('./pages/services/MobileAppDevelopmentPage'));
const SearchEngineOptimizationPage   = lazy(() => import('./pages/services/SearchEngineOptimizationPage'));
const GoogleAdsPage                  = lazy(() => import('./pages/services/GoogleAdsPage'));
const SeoPlansPage                   = lazy(() => import('./pages/services/SeoPlansPage'));
const SeoPricePage                   = lazy(() => import('./pages/services/SeoPricePage'));
const PricingPage        = lazy(() => import('./pages/PricingPage'));
const AuthPage           = lazy(() => import('./pages/portal/AuthPage'));
const CheckoutPage       = lazy(() => import('./pages/portal/CheckoutPage'));
const CustomPaymentPage  = lazy(() => import('./pages/portal/CustomPaymentPage'));
const DashboardPage      = lazy(() => import('./pages/portal/DashboardPage'));
const AdminPage          = lazy(() => import('./pages/portal/AdminPage'));
// The CMS. One lazy chunk for the whole panel, so a normal visitor never
// downloads the editor.
const AdminApp           = lazy(() => import('./admin/AdminApp'));
const BlogPage           = lazy(() => import('./pages/BlogPage'));
const BlogPostPage       = lazy(() => import('./pages/BlogPostPage'));
const ContactPage        = lazy(() => import('./pages/ContactPage'));
const IndustryPage       = lazy(() => import('./pages/IndustryPage'));
const IndustriesPage     = lazy(() => import('./pages/IndustriesPage'));
const ComparePage        = lazy(() => import('./pages/ComparePage'));
const PrivacyPage        = lazy(() => import('./pages/PrivacyPage'));
const TermsPage          = lazy(() => import('./pages/TermsPage'));
const RefundPolicyPage   = lazy(() => import('./pages/RefundPolicyPage'));
const DisclaimerPage     = lazy(() => import('./pages/DisclaimerPage'));
const CareersPage        = lazy(() => import('./pages/CareersPage'));
const PartnerPage        = lazy(() => import('./pages/PartnerPage'));
const LocationHubPage    = lazy(() => import('./pages/LocationHubPage'));
const LocationPage       = lazy(() => import('./pages/LocationPage'));
const BestWebDevNewarkPage = lazy(() => import('./pages/BestWebDevNewarkPage'));
const FreeAuditPage      = lazy(() => import('./pages/FreeAuditPage'));
const ThankYouPage       = lazy(() => import('./pages/ThankYouPage'));
const NotFoundPage       = lazy(() => import('./pages/NotFoundPage'));

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) { window.scrollTo(0, 0); return; }

    // Cross-route hash links (e.g. the Tools menu's "Check My Website" pointing
    // at /services/website-development#website-check) land here before the lazy
    // route chunk has rendered, so the anchor usually isn't in the DOM yet.
    // Retry across a few frames instead of silently leaving the visitor at the
    // top of a page they were deep-linked into.
    let frames = 0;
    let raf = requestAnimationFrame(function find() {
      const el = document.getElementById(hash.slice(1));
      // No behavior option: the global `scroll-behavior` handles smoothness and
      // is already neutralized under prefers-reduced-motion.
      if (el) return el.scrollIntoView({ block: 'start' });
      if (frames++ < 90) raf = requestAnimationFrame(find);
      else window.scrollTo(0, 0);
    });
    return () => cancelAnimationFrame(raf);
  }, [pathname, hash]);
  return null;
}

// Minimal fallback — navbar/footer stay visible, only content area shows spinner
function PageLoader() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="w-8 h-8 rounded-full border-2 border-brand-purple/30 border-t-brand-purple animate-spin" />
    </div>
  );
}

function Layout() {
  return (
    <>
      <ScrollProgress />
      <Navbar />
      <div className="md:pt-9">
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/"                        element={<HomePage />} />
            <Route path="/about"                   element={<AboutPage />} />
            <Route path="/services"                element={<ServicesPage />} />
            <Route path="/services/website-development"          element={<WebsiteDevelopmentPage />} />
            <Route path="/services/mobile-app-development"        element={<MobileAppDevelopmentPage />} />
            <Route path="/services/search-engine-optimization"  element={<SearchEngineOptimizationPage />} />
            <Route path="/services/google-ads"                   element={<GoogleAdsPage />} />
            <Route path="/services/seo-plans"                    element={<SeoPlansPage />} />
            <Route path="/services/seo-price"                    element={<SeoPricePage />} />
            <Route path="/services/:serviceId"                   element={<ServiceDetailPage />} />
            <Route path="/pricing"                 element={<PricingPage />} />

            {/* Subscription portal (demo — payment bypassed) */}
            <Route path="/login"                   element={<AuthPage mode="login" />} />
            <Route path="/signup"                  element={<AuthPage mode="signup" />} />
            <Route path="/checkout"                element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>} />
            <Route path="/pay"                     element={<CustomPaymentPage />} />
            <Route path="/dashboard"               element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
            {/* Demo customer/subscription back-office (localStorage). Moved off
                /admin so the real content panel can live there. */}
            <Route path="/portal/admin"            element={<ProtectedRoute adminOnly><AdminPage /></ProtectedRoute>} />

            <Route path="/blog"                    element={<BlogPage />} />
            <Route path="/blog/:slug"              element={<BlogPostPage />} />
            <Route path="/contact"                 element={<ContactPage />} />
            <Route path="/industries"              element={<IndustriesPage />} />
            <Route path="/industries/:sector"      element={<IndustryPage />} />
            <Route path="/compare/:slug"           element={<ComparePage />} />
            <Route path="/privacy"                 element={<PrivacyPage />} />
            <Route path="/terms"                   element={<TermsPage />} />
            <Route path="/refund-policy"           element={<RefundPolicyPage />} />
            <Route path="/disclaimer"              element={<DisclaimerPage />} />
            <Route path="/careers"                 element={<CareersPage />} />
            <Route path="/partners"                element={<PartnerPage />} />
            <Route path="/locations"               element={<LocationHubPage />} />
            <Route path="/locations/:state"        element={<LocationPage type="state" />} />
            <Route path="/locations/:state/:city"  element={<LocationPage type="city" />} />
            <Route path="/best-website-developer-in-newark" element={<BestWebDevNewarkPage />} />
            <Route path="/free-seo-audit"          element={<FreeAuditPage />} />
            <Route path="/thank-you"               element={<ThankYouPage />} />
            <Route path="*"                        element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </div>
      <Footer />
      <StickyMobileCTA />
    </>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <AuthProvider>
          <ScrollToTop />
          <Routes>
            {/* The CMS renders bare: it brings its own header, sidebar and
                scroll behaviour, so it must sit OUTSIDE the site chrome
                (navbar, footer, sticky mobile CTA) rather than inside it. */}
            <Route
              path="/admin/*"
              element={<Suspense fallback={<PageLoader />}><AdminApp /></Suspense>}
            />
            <Route path="*" element={<Layout />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </MotionConfig>
  );
}
