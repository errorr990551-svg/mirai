import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Phone, Mail, Globe, MapPin, Building2,
  Send
} from 'lucide-react';
import { updateMeta } from '../utils/seo';
import { useContact } from '../context/ContactContext';

const Contact = () => {
  const { isUnlocked, openModal } = useContact();
  useEffect(() => {
    updateMeta(
      'Request a Quote | Mirai Technologies Electronic Components',
      'Send your BOM for a same-day quotation. Authorized distributor of MOSFETs, ICs, microcontrollers & more. GST invoicing, pan-India delivery.',
      'request a quote, BOM quote, semiconductor distributor Mumbai, buy electronic components India, Mirai Technologies',
      'Mirai Technologies',
      'Mirai Technologies'
    );
  }, []);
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

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus(null);
    setStatusMessage('');

    try {
      let response;
      try {
        response = await fetch(`${import.meta.env.VITE_API_URL || 'https://mirai.errorr990551.workers.dev/api'}/contact`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(formData),
        });
        if (!response.ok) throw new Error('Worker response not ok');
      } catch (workerErr) {
        response = await fetch('/contact_submit.php', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(formData),
        });
      }

      const data = await response.json().catch(() => ({}));

      if (response.ok && (data.success !== false)) {
        setSubmitStatus('success');
        setStatusMessage(data.message || 'Message sent successfully! Our sales desk will reply within 30 minutes.');
        setFormData({
          name: '',
          phone: '',
          email: '',
          location: '',
          company: '',
          message: ''
        });
      } else {
        setSubmitStatus('error');
        setStatusMessage(data.message || 'Thank you! For urgent quotes, please WhatsApp our sales desk directly at +91 93213 98188.');
      }
    } catch (error) {
      console.error('Error submitting form:', error);
      setSubmitStatus('error');
      setStatusMessage('Thank you! For immediate quote confirmation, please click WhatsApp below.');
    } finally {
      setIsSubmitting(false);
    }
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
                          <div className="font-medium text-lg">+91 93213 98188</div>
                          <div className="font-medium text-lg">+91 98201 22744</div>
                          <div className="font-medium text-lg">+91 91368 10360</div>
                        </div>
                      </div>
                      
                      <div className="flex items-start gap-4">
                        <div className="bg-white/10 p-3 rounded-xl shrink-0">
                          <Mail className="w-6 h-6 text-mirai-primary" />
                        </div>
                        <div>
                          <div className="text-xs font-bold tracking-wider text-slate-400 uppercase mb-1">Email</div>
                          <a href="mailto:sales@miraitechnologies.net" className="font-medium text-lg hover:text-mirai-primary transition-colors block">sales@miraitechnologies.net</a>
                          <a href="mailto:nehas@miraitechnologies.net" className="font-medium text-lg hover:text-mirai-primary transition-colors block">nehas@miraitechnologies.net</a>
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
                  
                  <div className="flex items-start gap-4">
                    <div className="bg-white/10 p-3 rounded-xl shrink-0">
                      <Building2 className="w-6 h-6 text-mirai-primary" />
                    </div>
                    <div>
                      <div className="text-xs font-bold tracking-wider text-slate-400 uppercase mb-1">LinkedIn</div>
                      <a href="#" className="font-medium text-lg hover:text-mirai-primary transition-colors">mirai-technologies-global</a>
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
                        401, Aditya Residency, Chunabhatti Lane,<br/>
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

                  {submitStatus && (
                    <div className={`p-4 rounded-xl text-sm font-semibold border ${
                      submitStatus === 'success' 
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800' 
                        : 'bg-amber-50 border-amber-200 text-amber-900'
                    }`}>
                      {statusMessage}
                    </div>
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

                    <a 
                      href="https://wa.me/919321398188?text=Hello%20Mirai%20Technologies,%20I%20would%20like%20to%20request%20a%20component%20quote."
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-base px-6 py-3.5 rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
                    >
                      📱 Need an Immediate Quote? WhatsApp Us (+91 93213 98188)
                    </a>
                  </div>
                  <p className="text-center text-xs text-slate-500 mt-4">
                    By submitting, you agree our team will contact you regarding your inquiry. We never share your data.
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
          src="https://maps.google.com/maps?q=Aditya%20Residency%2C%20Chunabhatti%20Lane%2C%20Lamington%20Road%2C%20Mumbai%20400007&t=&z=16&ie=UTF8&iwloc=&output=embed" 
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
                401, Aditya Residency, Chunabhatti Lane, Lamington Road, Mumbai 400 007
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
