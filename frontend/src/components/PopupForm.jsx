import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, PhoneCall, CheckCircle2, MessageCircle } from 'lucide-react';

const PopupForm = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    location: '',
    company: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null); // 'success' | 'error' | null
  const [statusMessage, setStatusMessage] = useState('');
  const [phoneError, setPhoneError] = useState('');

  const { pathname } = useLocation();

  useEffect(() => {
    const handleOpenRFQ = (e) => {
      setIsOpen(true);
      window.miraiPopupShown = true;
      if (e.detail && e.detail.product) {
        setFormData(prev => ({
          ...prev,
          message: `Sourcing Inquiry for: ${e.detail.product}. `
        }));
      }
    };
    window.addEventListener('open-rfq', handleOpenRFQ);

    window.openMiraiRFQ = (productName) => {
      setIsOpen(true);
      window.miraiPopupShown = true;
      if (productName) {
        setFormData(prev => ({
          ...prev,
          message: `Sourcing Inquiry for: ${productName}. `
        }));
      }
    };

    return () => {
      window.removeEventListener('open-rfq', handleOpenRFQ);
      delete window.openMiraiRFQ;
    };
  }, []);

  useEffect(() => {
    // If the user is on the contact page, don't show the popup
    if (pathname === '/contact') {
      return;
    }

    if (window.miraiPopupShown) {
      return;
    }

    // Trigger popup on page load after user has engaged (30s delay)
    const timer = setTimeout(() => {
      setIsOpen(true);
      window.miraiPopupShown = true;
    }, 30000);
    
    return () => clearTimeout(timer);
  }, [pathname]);

  const handleClose = () => {
    setIsOpen(false);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'phone') {
      const cleaned = value.replace(/[^\d+ -]/g, '');
      setFormData(prev => ({ ...prev, [name]: cleaned }));
      if (cleaned.replace(/[^\d]/g, '').length >= 10) {
        setPhoneError('');
      }
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const digitsOnly = formData.phone.replace(/[^\d]/g, '');
    if (digitsOnly.length < 10) {
      setPhoneError('Please enter a valid 10-digit mobile number');
      return;
    }
    setPhoneError('');
    setIsSubmitting(true);
    setSubmitStatus(null);
    setStatusMessage('');

    try {
      let response;
      const payload = {
        ...formData,
        message: formData.message || 'RFQ Quote Request via Quick Form'
      };

      try {
        response = await fetch(`${import.meta.env.VITE_API_URL || 'https://mirai.errorr990551.workers.dev/api'}/contact`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
        });
        if (!response.ok) throw new Error('Worker response not ok');
      } catch (workerErr) {
        response = await fetch('/contact_submit.php', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
        });
      }

      const data = await response.json().catch(() => ({}));

      if (response.ok && data.success !== false) {
        setSubmitStatus('success');
        setStatusMessage(data.message || 'Quote request received! Our team will send pricing within 30 minutes.');
        setFormData({
          name: '',
          phone: '',
          email: '',
          location: '',
          company: '',
          message: ''
        });
        setTimeout(() => {
          setIsOpen(false);
          setSubmitStatus(null);
        }, 3000);
      } else {
        setSubmitStatus('error');
        setStatusMessage('Thank you! If you need instant pricing, please WhatsApp our sales desk directly at +91 93213 98188.');
      }
    } catch (error) {
      console.error('Error submitting form:', error);
      setSubmitStatus('error');
      setStatusMessage('Thank you! For fastest response, please tap below to send your BOM on WhatsApp.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (pathname === '/contact') {
    return null;
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6">
          {/* Backdrop */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
          />

          {/* Modal content */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", duration: 0.4, bounce: 0.2 }}
            className="relative w-full max-w-lg bg-white rounded-2xl sm:rounded-3xl shadow-2xl z-10 my-4"
          >
            {/* Close Button */}
            <button 
              onClick={handleClose}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors z-20"
              aria-label="Close dialog"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="p-5 sm:p-6 max-h-[85vh] overflow-y-auto no-scrollbar rounded-2xl sm:rounded-3xl">
              <div className="mb-3">
                <span className="inline-block text-[11px] font-bold uppercase tracking-wider bg-blue-50 text-mirai-primary px-2.5 py-1 rounded-full mb-1">
                  ⚡ Fast B2B Quotation
                </span>
                <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 pr-8">
                  Get a Component Quote in 30 Minutes
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Fields marked with <span className="text-rose-500 font-bold">*</span> are required.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 block">
                      Name <span className="text-rose-500">*</span>
                    </label>
                    <input 
                      type="text" 
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Your Name" 
                      required 
                      disabled={isSubmitting}
                      className="w-full bg-[#f8fafc] border border-slate-200 text-slate-900 rounded-xl px-3.5 py-2 focus:outline-none focus:ring-2 focus:ring-mirai-primary/50 focus:border-mirai-primary transition-all placeholder-slate-400 text-sm disabled:opacity-75" 
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 block">
                      Phone No <span className="text-rose-500">*</span>
                    </label>
                    <input 
                      type="tel" 
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="+91 98765 43210" 
                      required 
                      disabled={isSubmitting}
                      className={`w-full bg-[#f8fafc] border ${phoneError ? 'border-rose-400 ring-1 ring-rose-300' : 'border-slate-200'} text-slate-900 rounded-xl px-3.5 py-2 focus:outline-none focus:ring-2 focus:ring-mirai-primary/50 focus:border-mirai-primary transition-all placeholder-slate-400 text-sm disabled:opacity-75`} 
                    />
                    {phoneError && (
                      <p className="text-[11px] text-rose-500 font-medium">{phoneError}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-600 block">
                      Email <span className="text-slate-400 text-[10px] font-normal">(Optional)</span>
                    </label>
                    <input 
                      type="email" 
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="you@company.com" 
                      disabled={isSubmitting}
                      className="w-full bg-[#f8fafc] border border-slate-200 text-slate-900 rounded-xl px-3.5 py-2 focus:outline-none focus:ring-2 focus:ring-mirai-primary/50 focus:border-mirai-primary transition-all placeholder-slate-400 text-sm disabled:opacity-75" 
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-600 block">
                      Company <span className="text-slate-400 text-[10px] font-normal">(Optional)</span>
                    </label>
                    <input 
                      type="text" 
                      name="company"
                      value={formData.company}
                      onChange={handleChange}
                      placeholder="Company Name" 
                      disabled={isSubmitting}
                      className="w-full bg-[#f8fafc] border border-slate-200 text-slate-900 rounded-xl px-3.5 py-2 focus:outline-none focus:ring-2 focus:ring-mirai-primary/50 focus:border-mirai-primary transition-all placeholder-slate-400 text-sm disabled:opacity-75" 
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600 block">
                    Part Numbers or Requirement <span className="text-slate-400 text-[10px] font-normal">(Optional)</span>
                  </label>
                  <textarea 
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="e.g. IRFP460, STM32F103, 1000 pcs requirement" 
                    rows="2"
                    disabled={isSubmitting}
                    className="w-full bg-[#f8fafc] border border-slate-200 text-slate-900 rounded-xl px-3.5 py-2 focus:outline-none focus:ring-2 focus:ring-mirai-primary/50 focus:border-mirai-primary transition-all placeholder-slate-400 resize-none text-sm disabled:opacity-75" 
                  ></textarea>
                </div>

                {submitStatus && (
                  <div className={`p-3 rounded-xl text-xs font-semibold border ${
                    submitStatus === 'success' 
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800' 
                      : 'bg-amber-50 border-amber-200 text-amber-900'
                  }`}>
                    {statusMessage}
                  </div>
                )}

                <div className="pt-1 space-y-2">
                  <button 
                    type="submit" 
                    disabled={isSubmitting}
                    className={`w-full bg-mirai-primary hover:bg-blue-700 text-white font-bold text-sm px-5 py-2.5 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 ${
                      isSubmitting ? 'opacity-70 cursor-not-allowed' : ''
                    }`}
                  >
                    {isSubmitting ? 'Sending Request...' : 'Get Instant GST Quote'} <Send className="w-4 h-4" />
                  </button>

                  <a 
                    href="https://wa.me/919321398188?text=Hello%20Mirai%20Technologies,%20I%20would%20like%20to%20request%20a%20component%20quote."
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs px-4 py-2.5 rounded-xl shadow-sm transition-all flex items-center justify-center gap-2"
                  >
                    <MessageCircle className="w-4 h-4" /> Or Quick RFQ on WhatsApp (+91 93213 98188)
                  </a>
                </div>

                <p className="text-[10px] text-slate-400 text-center pt-1 leading-normal">
                  🔒 ISO 9001:2015 certified distributor. Direct GST invoices with full CoC traceability.
                </p>
              </form>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default PopupForm;
