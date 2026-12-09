import React, { useEffect, Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Navbar from './components/Navbar';
import { updateMeta, injectOrganizationSchema, updatePageSEO } from './utils/seo';
import HeroSection from './components/HeroSection';
import AboutSection from './components/AboutSection';
import FeaturesSection from './components/FeaturesSection';
import PartnersSection from './components/PartnersSection';
import StatsSection from './components/StatsSection';
import IndustriesSection from './components/IndustriesSection';
import CTASection from './components/CTASection';
import FAQSection from './components/FAQSection';
import Footer from './components/Footer';
import AboutUs from './components/AboutUs';
import Certifications from './components/Certifications';
import Contact from './components/Contact';
import PopupForm from './components/PopupForm';
import ContactUnlockModal from './components/ContactUnlockModal';
import { ContactProvider } from './context/ContactContext';
import ScrollToTop from './components/ScrollToTop';
// Heavy routes load on demand so the product list (≈13 MB) and city data (≈3 MB) stay out of the main bundle.
// If a chunk fails to load (e.g. a tab opened before a deploy asks for an old file), reload the
// page once to pick up the current build instead of leaving a blank screen.
const lazyPage = (load) => lazy(() => load()
  .then((mod) => { sessionStorage.removeItem('chunk-reload'); return mod; })
  .catch((err) => {
    if (!sessionStorage.getItem('chunk-reload')) {
      sessionStorage.setItem('chunk-reload', '1');
      window.location.reload();
      return new Promise(() => {});
    }
    throw err;
  }));
const ProductsPage = lazyPage(() => import('./components/ProductsPage'));
const ProductDetailPage = lazyPage(() => import('./components/ProductDetailPage'));
const BlogPage = lazyPage(() => import('./components/BlogPage'));
const BlogPostPage = lazyPage(() => import('./components/BlogPostPage'));
const MarketArea = lazyPage(() => import('./components/MarketArea'));
const CityRoute = lazyPage(() => import('./components/CityRoute'));
import { citySlugs } from './data/citySlugs';



import ApplicationsListPage from './components/ApplicationsListPage';
import ApplicationPage from './components/ApplicationPage';
import CategoryDistributorPage from './components/CategoryDistributorPage';
import AuthorizedBrandsPage from './components/AuthorizedBrandsPage';
import RedirectHandler from './components/RedirectHandler';
import IcFamilyPage from './components/IcFamilyPage';
import { icFamilies } from './data/icFamilies';
const IcPartSearch = lazyPage(() => import('./components/IcPartSearch'));

// Shown for any URL without a page. The server answers such URLs with 404.html (a real 404
// status); this keeps the same title and noindex when the app is already running.
function NotFound() {
  useEffect(() => {
    updatePageSEO('Page Not Found | Mirai Technologies', 'The page you are looking for does not exist or has moved.', null, 'noindex, follow');
  }, []);
  return (
    <div className="pt-36 pb-24 text-center min-h-[60vh] flex flex-col items-center justify-center px-4">
      <span className="text-mirai-primary font-bold text-sm uppercase tracking-widest mb-3">Error 404</span>
      <h1 className="text-4xl sm:text-5xl font-black text-slate-900 mb-4">Page Not Found</h1>
      <p className="text-slate-600 max-w-md mx-auto mb-8 text-base">
        The page you are looking for does not exist or has been moved. Check the URL or return to our catalog.
      </p>
      <div className="flex gap-4">
        <Link to="/" className="bg-mirai-primary text-white font-bold px-6 py-3 rounded-xl hover:bg-blue-600 transition-colors">
          Back to Home
        </Link>
        <Link to="/products" className="border border-slate-300 text-slate-700 font-semibold px-6 py-3 rounded-xl hover:bg-slate-50 transition-colors">
          Browse Products
        </Link>
      </div>
    </div>
  );
}


import HomeProductSections from './components/HomeProductSections';
import HomeQualityAndDelivery from './components/HomeQualityAndDelivery';
import HomeContactSection from './components/HomeContactSection';

function SitemapRedirect() {
  useEffect(() => {
    window.location.replace('/sitemap.xml');
  }, []);
  return null;
}

function Home() {
  useEffect(() => {
    updateMeta(
      'Electronic Components Distributor India | Mirai Tech',
      'Authorized electronic components distributor in Mumbai since 1999. Genuine ICs, MOSFETs, microcontrollers & passives with CoC, GST bill & pan-India delivery.',
      'electronic components distributor India, semiconductor distributor Mumbai, buy electronic components India',
      'Mirai Technologies',
      'Mirai Technologies'
    );
    injectOrganizationSchema();
  }, []);

  return (
    <>
      <HeroSection />
      <AboutSection />
      <HomeProductSections />
      <IndustriesSection />
      <HomeQualityAndDelivery />
      <FAQSection />
      <HomeContactSection />
    </>
  );
}

function App() {
  useEffect(() => {
    // Wake up Render backend on app mount
    const apiUrl = import.meta.env.VITE_API_URL || 'https://mirai.errorr990551.workers.dev/api';
    const healthUrl = apiUrl.endsWith('/api') 
      ? apiUrl.replace(/\/api$/, '/health') 
      : `${apiUrl}/health`;
    
    fetch(healthUrl)
      .then(res => console.log('Backend server keep-warm ping status:', res.status))
      .catch(err => console.warn('Backend server keep-warm ping failed:', err));
  }, []);

  return (
    <ContactProvider>
      <Router>
        <ScrollToTop />
        <RedirectHandler />
        <div className="min-h-screen bg-white font-sans text-slate-900 overflow-x-hidden">
          <PopupForm />
          <ContactUnlockModal />
          <Navbar />
          
          <Suspense fallback={<div className="min-h-screen" />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<AboutUs />} />
            <Route path="/certificate" element={<Certifications />} />
            
            {/* Dedicated Pillar & Distributor Routes */}
            <Route path="/authorized-distributor-brands" element={<AuthorizedBrandsPage />} />
            <Route path="/mosfet-distributor" element={<CategoryDistributorPage pageSlug="mosfet-distributor" />} />
            <Route path="/transistor-distributor" element={<CategoryDistributorPage pageSlug="transistor-distributor" />} />
            <Route path="/microcontroller-distributor" element={<CategoryDistributorPage pageSlug="microcontroller-distributor" />} />
            <Route path="/voltage-regulator-distributor" element={<CategoryDistributorPage pageSlug="voltage-regulator-distributor" />} />
            <Route path="/diode-rectifier-distributor" element={<CategoryDistributorPage pageSlug="diode-rectifier-distributor" />} />
            <Route path="/optocoupler-distributor" element={<CategoryDistributorPage pageSlug="optocoupler-distributor" />} />
            <Route path="/igbt-distributor" element={<CategoryDistributorPage pageSlug="igbt-distributor" />} />
            <Route path="/ic-distributor" element={<CategoryDistributorPage pageSlug="ic-distributor" />} />

            {/* Products catalog – optional :categorySlug for filtered views */}
            <Route path="/products" element={<ProductsPage />} />
            <Route path="/products/:categorySlug" element={<ProductsPage />} />
            {/* Product detail – wildcard supports multi-segment slugs like /product/integrated-circuit/lm358ld08t */}
            {icFamilies.map((f) => (
              <Route key={f.id} path={f.url} element={<IcFamilyPage id={f.id} />} />
            ))}
            <Route path="/ic-part-search" element={<IcPartSearch />} />
            <Route path="/product/*" element={<ProductDetailPage />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/rfq" element={<Contact />} />
            <Route path="/bom-upload" element={<Contact />} />
            <Route path="/quote" element={<Contact />} />
            <Route path="/applications" element={<ApplicationsListPage />} />
            <Route path="/applications/:slug" element={<ApplicationPage />} />
            <Route path="/blog" element={<BlogPage />} />
            <Route path="/blog/:slug" element={<BlogPostPage />} />
            <Route path="/market-area" element={<MarketArea />} />
            <Route path="/sitemap" element={<SitemapRedirect />} />
            <Route path="/sitemap.xml" element={<SitemapRedirect />} />
            {citySlugs.map((slug) => (
              <Route key={slug} path={slug} element={<CityRoute slug={slug} />} />
            ))}
            <Route path="*" element={<NotFound />} />
          </Routes>
          </Suspense>
          
          <Footer />
        </div>
      </Router>
    </ContactProvider>
  );
}

export default App;
