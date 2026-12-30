import { useEffect, Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Navbar from './components/Navbar';
import { updatePageSEO } from './utils/seo';
import { API_URL } from './utils/sendEnquiry';
import Footer from './components/Footer';
import DeferredModals from './components/DeferredModals';
import { ContactProvider } from './context/ContactContext';
import ScrollToTop from './components/ScrollToTop';
import { reloadOnce, clearReloadFlag } from './utils/chunkReload';
// Every page loads on demand, so the first download of any page holds only the shared frame (navbar,
// footer, router) plus that page; page data comes from small per-page files (utils/dataFiles.js).
// If a chunk fails to load (e.g. a tab opened before a deploy asks for an old file), reload the
// page once to pick up the current build instead of leaving a blank screen.
const lazyPage = (load) => lazy(() => load()
  .then((mod) => { clearReloadFlag(); return mod; })
  .catch((err) => {
    if (reloadOnce()) return new Promise(() => {});
    throw err;
  }));
const HomePage = lazyPage(() => import('./components/HomePage'));
const AboutUs = lazyPage(() => import('./components/AboutUs'));
const Certifications = lazyPage(() => import('./components/Certifications'));
const Contact = lazyPage(() => import('./components/Contact'));
const PrivacyPolicy = lazyPage(() => import('./components/PrivacyPolicy'));
const ProductsPage = lazyPage(() => import('./components/ProductsPage'));
const ProductDetailPage = lazyPage(() => import('./components/ProductDetailPage'));
const BlogPage = lazyPage(() => import('./components/BlogPage'));
const BlogPostPage = lazyPage(() => import('./components/BlogPostPage'));
const MarketArea = lazyPage(() => import('./components/MarketArea'));
const CityRoute = lazyPage(() => import('./components/CityRoute'));
import { citySlugs } from './data/citySlugs';



const ApplicationsListPage = lazyPage(() => import('./components/ApplicationsListPage'));
const ApplicationPage = lazyPage(() => import('./components/ApplicationPage'));
const CategoryDistributorPage = lazyPage(() => import('./components/CategoryDistributorPage'));
const AuthorizedBrandsPage = lazyPage(() => import('./components/AuthorizedBrandsPage'));
import RedirectHandler from './components/RedirectHandler';
const IcFamilyPage = lazyPage(() => import('./components/IcFamilyPage'));
import { icFamilyRoutes } from './data/icRoutes';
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


function SitemapRedirect() {
  useEffect(() => {
    window.location.replace('/sitemap.xml');
  }, []);
  return null;
}

function App() {
  useEffect(() => {
    // Wake up the form backend, a few seconds after the page has loaded so the request never
    // competes with the page's own files.
    const healthUrl = API_URL.endsWith('/api')
      ? API_URL.replace(/\/api$/, '/health')
      : `${API_URL}/health`;
    const ping = () => fetch(healthUrl)
      .then(res => console.log('Backend server keep-warm ping status:', res.status))
      .catch(err => console.warn('Backend server keep-warm ping failed:', err));
    let timer;
    const schedule = () => { timer = setTimeout(ping, 3000); };
    if (document.readyState === 'complete') schedule();
    else window.addEventListener('load', schedule, { once: true });
    return () => { window.removeEventListener('load', schedule); clearTimeout(timer); };
  }, []);

  return (
    <ContactProvider>
      <Router>
        <ScrollToTop />
        <RedirectHandler />
        <div className="min-h-screen bg-white font-sans text-slate-900 overflow-x-hidden">
          <DeferredModals />
          <Navbar />
          
          <Suspense fallback={<div className="min-h-screen" />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutUs />} />
            <Route path="/certificate" element={<Certifications />} />
            <Route path="/privacy-policy" element={<PrivacyPolicy />} />
            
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
            {icFamilyRoutes.map((f) => (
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
