import { Phone, MessageCircle } from 'lucide-react';
import { getPhones, telHref, whatsAppHref } from '../utils/contactDetails';
import { track } from '../utils/track';

// `source` names where on the site the link was clicked, for the reports in Google Analytics.
export const PhoneLink = ({ phone, source, className, children }) => (
  <a href={telHref(phone)} onClick={() => track('phone_call_click', { source })} className={className}>
    {children || phone}
  </a>
);

// Phone number and WhatsApp button, shown under a form once the enquiry has been sent.
const DirectContact = ({ source, message }) => {
  const [phone] = getPhones();
  const button = 'flex items-center justify-center gap-2 font-bold text-sm px-5 py-3 rounded-xl text-white transition-colors';
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <PhoneLink phone={phone} source={source} className={`${button} bg-mirai-primary hover:bg-blue-700`}>
        <Phone className="w-4 h-4" /> {phone}
      </PhoneLink>
      <a
        href={whatsAppHref(message)}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => track('whatsapp_click', { source })}
        className={`${button} bg-emerald-700 hover:bg-emerald-800`}
      >
        <MessageCircle className="w-4 h-4" /> Continue on WhatsApp
      </a>
    </div>
  );
};

export default DirectContact;
