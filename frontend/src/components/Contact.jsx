import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Phone, Mail, Globe, MapPin, Building2,
  Send, Paperclip, FileSpreadsheet
} from 'lucide-react';
import { updateMeta } from '../utils/seo';
import { PAGE_META } from '../data/pageMeta';
import { useContact } from '../context/ContactContext';
import { sendEnquiry } from '../utils/sendEnquiry';
import { getEmails, getPhones } from '../utils/contactDetails';
import { track } from '../utils/track';
import DirectContact, { PhoneLink } from './DirectContact';

const Contact = () => {
  const { isUnlocked, openModal, unlockDetails } = useContact();
  useEffect(() => {
    updateMeta(
      PAGE_META['/contact'].title,
      PAGE_META['/contact'].description,
      'request a quote, BOM quote, semiconductor distributor Mumbai, buy electronic components India, Mirai Technologies',
      'Mirai Technologies',
      'Mirai Technologies'
    );
  }, []);
  const [formData, setFormData] = useState(() => {
    // Prefill from part search / family pages and from the links AI agents make (public/mcp.php):
    // /contact?part=LM358DR&mfr=Texas%20Instruments&qty=500
    const q = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
    const part = (q?.get('part') || '').slice(0, 80);
    const mfr = (q?.get('mfr') || '').slice(0, 80);
    const qty = /^\d{1,9}$/.test(q?.get('qty') || '') ? q.get('qty') : '';
    return {
      name: '',
      phone: '',
      email: '',
      location: '',
      company: '',
      message: part ? `Please quote: ${part}${mfr ? ` (${mfr})` : ''}\nQuantity: ${qty}` : ''
    };
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null); // 'success' | 'error' | null
  const [statusMessage, setStatusMessage] = useState('');
  const [bomFile, setBomFile] = useState(null);
  const [fileError, setFileError] = useState('');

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

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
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
      unlockDetails();
      track('generate_lead', { source: 'contact' });
    }
    setIsSubmitting(false);
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { staggerChildren: 0.15 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30, filter: 'blur(4px)' },
    visible: { 
      opacity: 1, y: 0, filter: 'blur(0px)',
      transition: { duration: 0.8, type: "spring", stiffness: 100, damping: 20 }
    }
  };



  return (
    <div className="bg-white min-h-screen">
      
      {/* 1. HERO SECTION */}
      <section className="relative pt-32 pb-20 lg:pt-40 lg:pb-28 overflow-hidden bg-slate-50">
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10">
          <div className="absolute top-[10%] left-[-5%] w-[50%] h-[50%] rounded-full bg-gradient-to-br from-blue-500/15 to-sky-500/15 blur-[150px]" />
          <div className="absolute bottom-[-10%] right-[-5%] w-[40%] h-[60%] rounded-full bg-gradient-to-tl from-pink-500/5 to-blue-500/15 blur-[150px]" />
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCI+PHBhdGggZD0iTTAgMGg0MHY0MEgweiIgZmlsbD0ibm9uZSIvPjxwYXRoIGQ9Ik0wIDM5LjVoNDBNMzkuNSAwdi00MCIgc3Ryb2tlPSIjMDAwMDAwIiBzdHJva2Utd2lkdGg9IjEiIG9wYWNpdHkiPSIwLjAzIi8+PC9zdmc+')] [mask-image:linear-gradient(to_bottom,white,transparent)]" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl">
            <motion.div 
              initial="hidden" animate="visible"
              variants={containerVariants}
            >
              <motion.div variants={itemVariants} className="text-sm font-bold tracking-widest text-blue-600 uppercase mb-4 inline-block bg-blue-50 border border-blue-100 px-4 py-1.5 rounded-full">
                Contact Mirai Technologies
              </motion.div>
              <motion.h1 variants={itemVariants} className="text-5xl sm:text-6xl lg:text-7xl font-black tracking-tight mb-8 leading-[1.1]">
                Get Your Quote in<br/>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-sky-600">24 Hours – Guaranteed</span>
              </motion.h1>
              <motion.p variants={itemVariants} className="text-lg sm:text-xl text-slate-600 mb-10 max-w-2xl leading-relaxed">
                Submit your RFQ, BOM, or part list today. Our sourcing experts will respond with competitive pricing, full availability, and traceability within 24 hours.
              </motion.p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. CONTACT INFO & FORM */}
      <section className="py-20 -mt-10 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            
            {/* Left: Contact Information */}
            <motion.div 
              className="lg:col-span-5 space-y-8"
              initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }}
              variants={containerVariants}
            >
              {/* Contact Info Card */}
              <motion.div variants={itemVariants} className="bg-slate-900 rounded-3xl p-8 lg:p-10 shadow-2xl relative overflow-hidden text-white">
                <div className="absolute top-0 right-0 w-64 h-64 bg-mirai-primary/20 rounded-full blur-[80px] -z-10" />
                <h3 className="text-2xl font-bold mb-8">Contact Information</h3>
                
                <div className="space-y-6">
                  {!isUnlocked ? (
                    <div className="flex flex-col gap-3 py-2">
                      <button 
                        onClick={openModal}
                        className="w-full text-center px-5 py-3.5 rounded-2xl text-sm font-bold border border-mirai-primary/30 hover:border-mirai-primary bg-mirai-primary/10 hover:bg-mirai-primary/20 text-white transition-all duration-300 shadow-lg shadow-mirai-primary/5 hover:scale-[1.02]"
                      >
                        Show Contact Details
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-start gap-4">
                        <div className="bg-white/10 p-3 rounded-xl shrink-0">
                          <Phone className="w-6 h-6 text-mirai-primary" />
                        </div>
                        <div>
                          <div className="text-xs font-bold tracking-wider text-slate-400 uppercase mb-1">Phone</div>
                          {getPhones().map((phone) => (
                            <PhoneLink key={phone} phone={phone} source="contact" className="font-medium text-lg hover:text-mirai-primary transition-colors block" />
                          ))}
                        </div>
                      </div>
                      
                      <div className="flex items-start gap-4">
                        <div className="bg-white/10 p-3 rounded-xl shrink-0">
                          <Mail className="w-6 h-6 text-mirai-primary" />
                        </div>
                        <div>
                          <div className="text-xs font-bold tracking-wider text-slate-400 uppercase mb-1">Email</div>
                          {getEmails().map((email) => (
                            <a key={email} href={`mailto:${email}`} className="font-medium text-lg hover:text-mirai-primary transition-colors block">{email}</a>
                          ))}
                        </div>
                      </div>
                    </>
                  )}

                  <div className="flex items-start gap-4">
                    <div className="bg-white/10 p-3 rounded-xl shrink-0">
                      <Globe className="w-6 h-6 text-mirai-primary" />
                    </div>
                    <div>
                      <div className="text-xs font-bold tracking-wider text-slate-400 uppercase mb-1">Website</div>
                      <a href="https://miraitechnologies.net" target="_blank" rel="noopener noreferrer" className="font-medium text-lg hover:text-mirai-primary transition-colors">miraitechnologies.net</a>
                    </div>
                  </div>

                </div>
              </motion.div>

              {/* Addresses Card */}
              <motion.div variants={itemVariants} className="bg-white rounded-3xl p-8 lg:p-10 shadow-xl border border-slate-100">
                <h3 className="text-2xl font-bold text-slate-900 mb-8">Our Addresses</h3>
                
                <div className="space-y-6">
                  <div className="flex items-start gap-4">
                    <div className="bg-slate-100 p-3 rounded-xl shrink-0">
                      <MapPin className="w-6 h-6 text-mirai-primary" />
                    </div>
                    <div>
                      <div className="text-xs font-bold tracking-wider text-slate-500 uppercase mb-1">Shipping Address</div>
                      <p className="font-medium text-slate-800 leading-relaxed">
                        401, Aditya Residency, Chunam Lane,<br/>
                        Lamington Road, Mumbai 400 007
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="bg-slate-100 p-3 rounded-xl shrink-0">
                      <Building2 className="w-6 h-6 text-mirai-primary" />
                    </div>
                    <div>
                      <div className="text-xs font-bold tracking-wider text-slate-500 uppercase mb-1">Billing Address</div>
                      <p className="font-medium text-slate-800 leading-relaxed">
                        1101 B, Kinjal Heights,<br/>
                        Tardeo, Mumbai 400 034
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>



            </motion.div>

            {/* Right: Contact Form */}
            <motion.div 
              className="lg:col-span-7"
              initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }}
              variants={containerVariants}
            >
              <motion.div variants={itemVariants} className="bg-white rounded-3xl p-8 lg:p-10 shadow-xl border border-slate-100">
                <h3 className="text-3xl font-black text-slate-900 mb-8">Send Us a Message</h3>
                
                <form className="space-y-6" onSubmit={handleSubmit}>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700 block">Name <span className="text-rose-500">*</span></label>
                      <input type="text" name="name" value={formData.name} onChange={handleChange} required disabled={isSubmitting} placeholder="Your Name" className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-mirai-primary/50 focus:border-mirai-primary transition-all placeholder-slate-400 disabled:opacity-75 disabled:cursor-not-allowed" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700 block">Phone No <span className="text-rose-500">*</span></label>
                      <input type="tel" name="phone" value={formData.phone} onChange={handleChange} required disabled={isSubmitting} placeholder="+91 XXXXX XXXXX" className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-mirai-primary/50 focus:border-mirai-primary transition-all placeholder-slate-400 disabled:opacity-75 disabled:cursor-not-allowed" />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700 block">Email <span className="text-rose-500">*</span></label>
                      <input type="email" name="email" value={formData.email} onChange={handleChange} required disabled={isSubmitting} placeholder="you@company.com" className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-mirai-primary/50 focus:border-mirai-primary transition-all placeholder-slate-400 disabled:opacity-75 disabled:cursor-not-allowed" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700 block">Company <span className="text-slate-400 text-xs font-normal">(Optional)</span></label>
                      <input type="text" name="company" value={formData.company} onChange={handleChange} disabled={isSubmitting} placeholder="Company Name" className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-mirai-primary/50 focus:border-mirai-primary transition-all placeholder-slate-400 disabled:opacity-75 disabled:cursor-not-allowed" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 block">Location <span className="text-slate-400 text-xs font-normal">(Optional)</span></label>
                    <input 
                      type="text" 
                      name="location" 
                      value={formData.location} 
                      onChange={handleChange} 
                      disabled={isSubmitting} 
                      placeholder="e.g., Mumbai, India" 
                      className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-mirai-primary/50 focus:border-mirai-primary transition-all placeholder-slate-400 disabled:opacity-75 disabled:cursor-not-allowed" 
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 block">Message <span className="text-rose-500">*</span></label>
                    <textarea 
                      rows="4" 
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      required
                      disabled={isSubmitting}
                      placeholder="Tell us about the parts or quantities you need..." 
                      className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-mirai-primary/50 focus:border-mirai-primary transition-all placeholder-slate-400 resize-none disabled:opacity-75 disabled:cursor-not-allowed"
                    ></textarea>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 block">
                      Upload your BOM <span className="text-slate-400 text-xs font-normal">(Excel or CSV — optional, for a faster bulk quote)</span>
                    </label>
                    <label className={`flex items-center gap-2.5 w-full bg-slate-50 border border-dashed ${fileError ? 'border-rose-400' : 'border-slate-300'} rounded-xl px-4 py-3 cursor-pointer hover:border-mirai-primary hover:bg-blue-50/40 transition-all ${isSubmitting ? 'opacity-75 pointer-events-none' : ''}`}>
                      {bomFile ? <FileSpreadsheet className="w-5 h-5 text-emerald-600 shrink-0" /> : <Paperclip className="w-5 h-5 text-slate-400 shrink-0" />}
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
                        className="text-xs text-slate-400 hover:text-rose-500 font-medium"
                      >
                        Remove file
                      </button>
                    )}
                    {fileError && <p className="text-xs text-rose-500 font-medium">{fileError}</p>}
                  </div>

                  {submitStatus && (
                    <div className={`p-4 rounded-xl text-sm font-semibold border ${
                      submitStatus === 'success' 
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800' 
                        : 'bg-amber-50 border-amber-200 text-amber-900'
                    }`}>
                      {statusMessage}
                    </div>
                  )}
                  {submitStatus === 'success' && (
                    <DirectContact source="contact" message="Hello Mirai Technologies, I have just sent a quote request from your website." />
                  )}

                  <div className="space-y-3">
                    <button 
                      type="submit" 
                      disabled={isSubmitting}
                      className={`w-full bg-mirai-primary hover:bg-opacity-90 text-white font-bold text-lg px-8 py-4 rounded-xl shadow-lg shadow-blue-600/20 hover:shadow-xl hover:shadow-blue-600/30 hover:-translate-y-1 transition-all flex items-center justify-center gap-2 ${
                        isSubmitting ? 'opacity-70 cursor-not-allowed' : ''
                      }`}
                    >
                      {isSubmitting ? 'Sending Request...' : 'Send Message'} <Send className="w-5 h-5" />
                    </button>
                  </div>
                  <p className="text-center text-xs text-slate-500 mt-4">
                    By submitting, you agree that our team may contact you about your inquiry. We never sell your data.{' '}
                    <Link to="/privacy-policy" className="underline hover:text-mirai-primary">Privacy policy</Link>
                  </p>
                </form>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 3. GOOGLE MAP SECTION */}
      <section className="w-full h-[450px] relative overflow-hidden border-t border-slate-100 shadow-inner">
        <iframe 
          title="Mirai Technologies Office Location Map"
          src="https://maps.google.com/maps?q=Aditya%20Residency%2C%20Chunam%20Lane%2C%20Lamington%20Road%2C%20Mumbai%20400007&t=&z=16&ie=UTF8&iwloc=&output=embed" 
          width="100%" 
          height="100%" 
          style={{ border: 0 }} 
          allowFullScreen="" 
          loading="lazy" 
          referrerPolicy="no-referrer-when-downgrade"
          className="w-full h-full filter grayscale-[15%] contrast-[105%] hover:grayscale-0 transition-all duration-500"
        ></iframe>

        {/* Floating Google Maps Link Card */}
        <div className="absolute top-6 left-6 md:left-10 bg-white/95 backdrop-blur-md p-4 rounded-2xl shadow-2xl border border-slate-100 max-w-xs z-20 flex flex-col gap-2.5">
          <div className="flex gap-2.5">
            <div className="bg-mirai-primary/10 p-2 rounded-xl h-9 w-9 shrink-0 flex items-center justify-center">
              <MapPin className="w-5 h-5 text-mirai-primary" />
            </div>
            <div>
              <h4 className="text-xs font-black text-slate-900 tracking-wide uppercase">Mirai Technologies</h4>
              <p className="text-[11px] text-slate-500 font-medium leading-normal mt-0.5">
                401, Aditya Residency, Chunam Lane, Lamington Road, Mumbai 400 007
              </p>
            </div>
          </div>
          <a 
            href="https://share.google/t5WBdLWIaTa08NkUl" 
            target="_blank" 
            rel="noopener noreferrer" 
            className="w-full bg-slate-900 hover:bg-mirai-primary text-white text-[11px] font-bold py-2 rounded-xl text-center transition-all shadow hover:shadow-md hover:-translate-y-0.5"
          >
            Open in Google Maps
          </a>
        </div>
      </section>

    </div>
  );
};

export default Contact;
