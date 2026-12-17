import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck, CheckCircle2, ArrowRight, Award, Send,
  HelpCircle, FileText, Check, Building2, BookOpen
} from 'lucide-react';
import { updatePageSEO, injectFAQSchema } from '../utils/seo';
import data from '../data/authorizedBrands';
import { Section } from './ContentSection';
import { formatDate } from '../utils/formatDate';

// All text comes from src/data/authorizedBrands.js, which scripts/prerender.mjs also renders.
// Only the four makers in data.brands may be called "authorized" (docs/ic-import/PLAN.md rule 2).
const AuthorizedBrandsPage = () => {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    company: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null);
  const [statusMessage, setStatusMessage] = useState('');

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus(null);

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'https://mirai.errorr990551.workers.dev/api'}/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          location: 'Authorized Brands Page RFQ',
          message: `[Authorized Brand RFQ] ${formData.message}`
        }),
      });

      const resData = await response.json();
      if (response.ok && resData.success) {
        setSubmitStatus('success');
        setStatusMessage(resData.message || 'RFQ received. Our sales team will reply within 24 hours.');
        setFormData({ name: '', phone: '', email: '', company: '', message: '' });
      } else {
        setSubmitStatus('error');
        setStatusMessage(resData.message || 'Submission failed. Please call +91 93213 98188.');
      }
    } catch {
      setSubmitStatus('error');
      setStatusMessage('Network error. Please call +91 93213 98188 or email sales@miraitechnologies.net.');
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    updatePageSEO(
      data.metaTitle,
      data.metaDescription,
      `https://miraitechnologies.net/${data.slug}`,
      'index, follow',
      data.metaTitle,
      data.metaDescription,
      'semiconductor distributor India, authorized semiconductor distributor, Texas Instruments distributor India, STMicroelectronics distributor India, Microchip distributor India, onsemi distributor India',
      data.author,
      'Mirai Technologies'
    );
    injectFAQSchema(data.faqs);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className="bg-white min-h-screen text-slate-900 overflow-hidden pt-28 pb-20">

      {/* 1. HERO HEADER */}
      <section className="bg-slate-950 text-white py-16 sm:py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-mirai-primary/20 via-blue-900/10 to-transparent pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">

          <nav aria-label="Breadcrumb" className="flex mb-6 text-xs font-bold tracking-widest text-slate-400 uppercase">
            <Link to="/" className="hover:text-white transition-colors">Home</Link>
            <span className="mx-2 text-slate-600">/</span>
            <span className="text-mirai-primary font-extrabold">Authorized Brands</span>
          </nav>

          <div className="max-w-4xl space-y-4">
            <div className="inline-flex items-center gap-2 bg-mirai-primary/20 border border-mirai-primary/40 px-3 py-1 rounded-full text-xs font-bold text-mirai-primary uppercase tracking-wider">
              <Award className="w-3.5 h-3.5" /> Authorized Manufacturer Distribution Lines
            </div>

            <h1 className="text-3xl sm:text-4xl md:text-5xl font-heading font-black tracking-tight leading-tight text-white">
              {data.h1}
            </h1>

            <p className="text-base sm:text-lg text-slate-300 leading-relaxed font-normal">
              {data.intro}
            </p>

            <p className="text-xs text-slate-400">
              By {data.author} · Updated {formatDate(data.updatedDate)}
            </p>

            <div className="flex flex-wrap items-center gap-6 pt-4 text-xs sm:text-sm text-slate-400 font-medium">
              <span className="flex items-center gap-1.5 text-emerald-400">
                <CheckCircle2 className="w-4 h-4" /> 4 Authorized Manufacturer Lines
              </span>
              <span className="flex items-center gap-1.5 text-blue-400">
                <ShieldCheck className="w-4 h-4" /> Factory Date Codes &amp; CoC
              </span>
              <span className="flex items-center gap-1.5 text-amber-400">
                <Building2 className="w-4 h-4" /> Mumbai Office, Pan-India Delivery
              </span>
            </div>
          </div>

        </div>
      </section>

      {/* 2. CONTENT + RFQ */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">

            <div className="lg:col-span-8 space-y-8">

              <div className="bg-blue-50/60 p-6 rounded-2xl border border-blue-200/80 space-y-2">
                <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-mirai-primary" /> What Our Authorized Lines Give You
                </h2>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  Texas Instruments, STMicroelectronics, Microchip and onsemi parts bought through our authorized lines come from the manufacturer's own distribution channel, with factory date codes, a Certificate of Conformance (CoC) and the original reel, tube or tray packing.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-6">
                {data.brands.map((brand) => (
                  <div key={brand.name} className="bg-slate-50/70 p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3 hover:border-mirai-primary/50 transition-all">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
                      <h2 className="text-xl font-heading font-black text-slate-900">{brand.name}</h2>
                      <span className="text-xs font-bold text-mirai-primary bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
                        {brand.category}
                      </span>
                    </div>
                    <p className="text-slate-700 text-sm leading-relaxed">
                      {brand.description}
                    </p>
                    <div className="pt-2 flex flex-wrap justify-between items-center gap-2">
                      <span className="text-xs text-emerald-700 font-semibold flex items-center gap-1">
                        <Check className="w-4 h-4 text-emerald-600" /> Authorized Line &amp; GST Billing
                      </span>
                      <Link to={brand.href} className="text-xs font-bold text-mirai-primary hover:underline flex items-center gap-1">
                        {brand.linkLabel} <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>

              {data.sections.map((sec) => <Section key={sec.heading} sec={sec} />)}

              {/* Other brands: supplied, but not authorized lines */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
                <h2 className="text-lg font-bold text-slate-900">Other Brands We Supply</h2>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  We also supply parts from the makers below. They are not among our authorized lines, so ask us about the source and documents for the specific parts you need when you request a quote.
                </p>
                <ul className="divide-y divide-slate-100">
                  {data.otherBrands.map((brand) => (
                    <li key={brand.name} className="py-3 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-slate-900">{brand.name}</span>
                      <Link to={brand.href} className="text-xs font-bold text-mirai-primary hover:underline flex items-center gap-1">
                        {brand.category} <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              {/* FAQ */}
              <div className="bg-slate-50 p-8 rounded-3xl border border-slate-200/80 space-y-6 pt-6">
                <h2 className="text-xl sm:text-2xl font-heading font-black text-slate-900 flex items-center gap-2">
                  <HelpCircle className="h-6 w-6 text-mirai-primary" /> Frequently Asked Questions
                </h2>
                <div className="space-y-4">
                  {data.faqs.map((faq) => (
                    <div key={faq.q} className="bg-white p-5 rounded-2xl border border-slate-200 space-y-2">
                      <h3 className="text-base font-bold text-slate-900">{faq.q}</h3>
                      <p className="text-sm text-slate-600 leading-relaxed">{faq.a}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Related pages */}
              <div className="p-8 rounded-3xl border border-slate-200/80 space-y-3">
                <h2 className="text-lg font-heading font-black text-slate-900">Related Pages</h2>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                  {data.related.map((r) => (
                    <li key={r.href}>
                      <Link to={r.href} className="text-mirai-primary font-semibold hover:underline">{r.label}</Link>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Sources */}
              <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-mirai-primary" /> Sources
                </h2>
                <p className="text-xs text-slate-600">Part figures on this page are taken from these manufacturer documents:</p>
                <ul className="list-disc pl-5 text-xs text-slate-600 space-y-1">
                  {data.sources.map((s) => <li key={s}>{s}</li>)}
                </ul>
              </div>

            </div>

            {/* Right RFQ Sidebar */}
            <div className="lg:col-span-4 space-y-6">
              <div className="bg-slate-950 text-white p-8 rounded-3xl shadow-xl sticky top-28 space-y-6 border border-slate-800">
                <div>
                  <h2 className="text-xl font-heading font-black text-white mb-2">Request Brand Stock RFQ</h2>
                  <p className="text-xs text-slate-400">
                    Send part numbers and quantities for TI, ST, Microchip, onsemi or other makers. We reply within 24 hours.
                  </p>
                </div>

                {submitStatus === 'success' ? (
                  <div className="p-4 bg-emerald-500/20 border border-emerald-500/40 rounded-2xl text-emerald-300 text-xs font-semibold space-y-2" role="status">
                    <CheckCircle2 className="h-6 w-6 text-emerald-400" />
                    <p>{statusMessage}</p>
                  </div>
                ) : (
                  <form onSubmit={handleFormSubmit} className="space-y-4">
                    {submitStatus === 'error' && (
                      <div className="p-3 bg-rose-500/20 border border-rose-500/40 rounded-xl text-rose-300 text-xs" role="alert">
                        {statusMessage}
                      </div>
                    )}
                    <div>
                      <label htmlFor="brand-rfq-name" className="block text-xs font-bold text-slate-400 mb-1">Your Name *</label>
                      <input
                        id="brand-rfq-name"
                        type="text"
                        name="name"
                        required
                        value={formData.name}
                        onChange={handleInputChange}
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-mirai-primary"
                        placeholder="John Doe"
                      />
                    </div>
                    <div>
                      <label htmlFor="brand-rfq-phone" className="block text-xs font-bold text-slate-400 mb-1">Mobile / Phone *</label>
                      <input
                        id="brand-rfq-phone"
                        type="tel"
                        name="phone"
                        required
                        value={formData.phone}
                        onChange={handleInputChange}
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-mirai-primary"
                        placeholder="+91 98765 43210"
                      />
                    </div>
                    <div>
                      <label htmlFor="brand-rfq-email" className="block text-xs font-bold text-slate-400 mb-1">Company / Email *</label>
                      <input
                        id="brand-rfq-email"
                        type="email"
                        name="email"
                        required
                        value={formData.email}
                        onChange={handleInputChange}
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-mirai-primary"
                        placeholder="procurement@company.com"
                      />
                    </div>
                    <div>
                      <label htmlFor="brand-rfq-message" className="block text-xs font-bold text-slate-400 mb-1">Brand &amp; Part Numbers</label>
                      <textarea
                        id="brand-rfq-message"
                        name="message"
                        rows={3}
                        value={formData.message}
                        onChange={handleInputChange}
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-mirai-primary"
                        placeholder="List part numbers and quantities required..."
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full bg-mirai-primary hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-xl text-sm transition-all duration-200 flex items-center justify-center gap-2 shadow-lg shadow-mirai-primary/20"
                    >
                      {isSubmitting ? 'Sending Request...' : 'Submit Brand RFQ'} <Send className="h-4 w-4" />
                    </button>
                  </form>
                )}

                <div className="pt-4 border-t border-slate-800 text-xs text-slate-400 space-y-2">
                  <p className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-emerald-400" /> Factory Date Codes &amp; Certificate of Conformance</p>
                  <p className="flex items-center gap-2"><FileText className="h-4 w-4 text-blue-400" /> Direct GST Billing Pan-India</p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

    </div>
  );
};

export default AuthorizedBrandsPage;
