import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import homeFaqs from '../data/homeFaqs';

const FAQSection = () => {
  const faqs = homeFaqs;

  const [activeIndex, setActiveIndex] = useState(null);

  const toggleFAQ = (index) => {
    setActiveIndex(activeIndex === index ? null : index);
  };

  return (
    <section className="py-24 bg-white relative border-t border-slate-100">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-heading font-black text-slate-900 inline-block relative pb-4">
            Frequently Asked Questions
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-16 h-1 bg-mirai-primary rounded-full" />
          </h2>
        </div>

        {/* Accordion Container */}
        <div className="space-y-4">
          {faqs.map((faq, index) => {
            const isOpen = activeIndex === index;
            return (
              <div 
                key={index}
                className={`bg-white rounded-xl shadow-sm border transition-all duration-300 overflow-hidden ${
                  isOpen ? 'border-mirai-primary shadow-md' : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                {/* Question Row */}
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => toggleFAQ(index)}
                  className="w-full flex items-center justify-between p-6 text-left focus:outline-none"
                >
                  <span className={`text-base sm:text-lg font-bold transition-colors duration-300 ${
                    isOpen ? 'text-mirai-primary' : 'text-slate-900'
                  }`}>
                    {faq.q}
                  </span>
                  <ChevronDown className={`w-5 h-5 transition-transform duration-300 flex-shrink-0 ml-4 ${
                    isOpen ? 'rotate-180 text-mirai-primary' : 'text-slate-400'
                  }`} />
                </button>

                {/* Answer Box: opens and closes with a CSS height transition (grid rows 0fr -> 1fr) */}
                <div
                  aria-hidden={!isOpen}
                  className={`grid transition-[grid-template-rows,opacity] duration-300 ease-in-out ${
                    isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="px-6 pb-6 pt-0 border-t border-slate-100">
                      <p className="text-slate-600 text-sm sm:text-base leading-relaxed pt-4">
                        {faq.a}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};

export default FAQSection;
