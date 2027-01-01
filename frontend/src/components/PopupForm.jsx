import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, PhoneCall, CheckCircle2, Paperclip, FileSpreadsheet } from 'lucide-react';
import { sendEnquiry } from '../utils/sendEnquiry';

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
  const [bomFile, setBomFile] = useState(null);
  const [fileError, setFileError] = useState('');

  // Read an uploaded BOM as base64 (data URL without the "data:...;base64," prefix) so it can travel
  // inside the existing JSON enquiry and arrive as an email attachment.
  const fileToBase64 = (file) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1] || '');
    reader.onerror = () => reject(new Error('read failed'));
    reader.readAsDataURL(file);
  });

  const handleFile = (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) { setBomFile(null); return; }
    if (!/\.(xlsx|xls|csv)$/i.test(f.name)) {
      setFileError('Please upload an Excel (.xlsx, .xls) or CSV file.');
      setBomFile(null);
      return;
    }
    if (f.size > 5 * 1024 * 1024) {
      setFileError('That file is over 5 MB. Please compress it or email it to us directly.');
      setBomFile(null);
      return;
    }
    setFileError('');
    setBomFile(f);
  };

  useEffect(() => {
    const handleOpenRFQ = (e) => {
      setIsOpen(true);
      if (e.detail && e.detail.product) {
        setFormData(prev => ({
          ...prev,
          message: `Sourcing Inquiry for: ${e.detail.product}. `
        }));
      }
    };
    window.addEventListener('open-rfq', handleOpenRFQ);

    // This form loads on demand (DeferredModals.jsx, which also opens it by itself). A request made
    // while it was loading is waiting in window.miraiPendingRFQ: open it now.
    window.miraiPopupReady = true;
    const pending = window.miraiPendingRFQ;
    let pendingTimer;
    if (pending) {
      pendingTimer = setTimeout(() => {
        if (window.miraiPendingRFQ !== pending) return;
        window.miraiPendingRFQ = null;
        handleOpenRFQ({ detail: pending });
      }, 0);
    }

    return () => {
      window.removeEventListener('open-rfq', handleOpenRFQ);
      window.miraiPopupReady = false;
      clearTimeout(pendingTimer);
    };
  }, []);

  const handleClose = () => {
    setIsOpen(false);
    window.dispatchEvent(new Event('rfq-closed'));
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

    let attachment;
    if (bomFile) {
      try {
        attachment = { filename: bomFile.name, content: await fileToBase64(bomFile) };
      } catch {
        setFileError('Could not read that file. Please try again or remove it.');
        setIsSubmitting(false);
        return;
      }
    }

    const { sent, message } = await sendEnquiry({
      ...formData,
      message: formData.message || (attachment ? 'BOM / bulk-quote request (file attached)' : 'RFQ Quote Request via Quick Form'),
      ...(attachment ? { attachment } : {})
    });
    setSubmitStatus(sent ? 'success' : 'error');
    setStatusMessage(message);
    if (sent) {
      setFormData({
        name: '',
        phone: '',
        email: '',
        location: '',
        company: '',
        message: ''
      });
      setBomFile(null);
      setFileError('');
      setTimeout(() => {
        setIsOpen(false);
        setSubmitStatus(null);
      }, 3000);
    }
    setIsSubmitting(false);
  };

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
                  Get a Component Quote Within 24 Hours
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

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600 block">
                    Upload your BOM <span className="text-slate-400 text-[10px] font-normal">(Excel or CSV — optional, faster quoting)</span>
                  </label>
                  <label className={`flex items-center gap-2 w-full bg-[#f8fafc] border border-dashed ${fileError ? 'border-rose-400' : 'border-slate-300'} rounded-xl px-3.5 py-2 cursor-pointer hover:border-mirai-primary hover:bg-blue-50/40 transition-all text-sm ${isSubmitting ? 'opacity-75 pointer-events-none' : ''}`}>
                    {bomFile ? <FileSpreadsheet className="w-4 h-4 text-emerald-600 shrink-0" /> : <Paperclip className="w-4 h-4 text-slate-400 shrink-0" />}
                    <span className={`truncate ${bomFile ? 'text-slate-800 font-medium' : 'text-slate-400'}`}>
                      {bomFile ? bomFile.name : 'Attach .xlsx, .xls or .csv (max 5 MB)'}
                    </span>
                    <input
                      type="file"
                      name="bom"
                      accept=".xlsx,.xls,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel,text/csv"
                      onChange={handleFile}
                      disabled={isSubmitting}
                      className="hidden"
                    />
                  </label>
                  {bomFile && (
                    <button
                      type="button"
                      onClick={() => { setBomFile(null); setFileError(''); }}
                      className="text-[11px] text-slate-400 hover:text-rose-500 font-medium"
                    >
                      Remove file
                    </button>
                  )}
                  {fileError && <p className="text-[11px] text-rose-500 font-medium">{fileError}</p>}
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

                <div className="pt-1">
                  <button 
                    type="submit" 
                    disabled={isSubmitting}
                    className={`w-full bg-mirai-primary hover:bg-blue-700 text-white font-bold text-sm px-5 py-2.5 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 ${
                      isSubmitting ? 'opacity-70 cursor-not-allowed' : ''
                    }`}
                  >
                    {isSubmitting ? 'Sending Request...' : 'Get a GST Quote'} <Send className="w-4 h-4" />
                  </button>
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
